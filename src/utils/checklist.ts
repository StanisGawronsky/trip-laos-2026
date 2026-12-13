import { useEffect, useSyncExternalStore } from "react";

export interface ChecklistItem {
  id: string;
  text: string;
  note?: string;
  due?: string;
  plans?: string[];
  custom?: boolean;
}

export interface ChecklistGroup {
  title: string;
  items: ChecklistItem[];
}

/** Każdy wpis ma znacznik czasu zmiany: przy scalaniu wygrywa nowszy (działa też po pracy offline). */
type Checked = Record<string, { v: boolean; t: number }>;
type Custom = Record<string, { text: string; t: number; del?: boolean }>;

export type SyncStatus = "off" | "connecting" | "synced" | "offline" | "error";

interface State {
  groups: ChecklistGroup[];
  checked: Checked;
  custom: Custom;
  topic: string | null;
  status: SyncStatus;
  syncedAt: number | null;
}

const CHECKED_KEY = "trip-checklist-v2";
const CUSTOM_KEY = "trip-checklist-custom-v2";
const TOPIC_KEY = "trip-sync";
const RELAY = "https://ntfy.sh";
const REPUBLISH_MS = 6 * 60 * 60 * 1000;

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function save(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, typeof value === "string" ? value : JSON.stringify(value));
  } catch {
    /* tryb prywatny */
  }
}

function initialChecked(): Checked {
  const v2 = load<Checked | null>(CHECKED_KEY, null);
  if (v2) return v2;
  const old = load<Record<string, boolean>>("trip-checklist", {});
  return Object.fromEntries(Object.entries(old).map(([id, v]) => [id, { v, t: 1 }]));
}

function initialCustom(): Custom {
  const v2 = load<Custom | null>(CUSTOM_KEY, null);
  if (v2) return v2;
  const old = load<{ id: string; text: string }[]>("trip-checklist-custom", []);
  return Object.fromEntries(old.map((c) => [c.id, { text: c.text, t: 1 }]));
}

function topicFromUrl(): string | null {
  const params = new URLSearchParams(window.location.search);
  const code = params.get("lista");
  if (!code || !/^[a-z0-9-]{12,64}$/i.test(code)) return null;
  params.delete("lista");
  const qs = params.toString();
  window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`);
  return code;
}

const urlTopic = topicFromUrl();
if (urlTopic) save(TOPIC_KEY, urlTopic);

let state: State = {
  groups: [],
  checked: initialChecked(),
  custom: initialCustom(),
  topic: urlTopic ?? (localStorage.getItem(TOPIC_KEY) || null),
  status: "off",
  syncedAt: null,
};
const listeners = new Set<() => void>();

function set(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

function persist() {
  save(CHECKED_KEY, state.checked);
  save(CUSTOM_KEY, state.custom);
}

/* ---------- scalanie ---------- */

interface Snapshot {
  c: Record<string, [0 | 1, number]>;
  u: Record<string, [string, number, 0 | 1]>;
}

function toSnapshot(checked: Checked, custom: Custom): Snapshot {
  return {
    c: Object.fromEntries(Object.entries(checked).map(([id, e]) => [id, [e.v ? 1 : 0, e.t]])),
    u: Object.fromEntries(Object.entries(custom).map(([id, e]) => [id, [e.text, e.t, e.del ? 1 : 0]])),
  };
}

function fromSnapshot(snap: Snapshot) {
  return {
    checked: Object.fromEntries(Object.entries(snap.c).map(([id, [v, t]]) => [id, { v: !!v, t }])) as Checked,
    custom: Object.fromEntries(Object.entries(snap.u).map(([id, [text, t, del]]) => [id, { text, t, del: !!del }])) as Custom,
  };
}

function mergeSnapshot(checked: Checked, custom: Custom, snap: Snapshot) {
  const c = { ...checked };
  const u = { ...custom };
  let changed = false;
  for (const [id, [v, t]] of Object.entries(snap.c ?? {})) {
    if (!c[id] || t > c[id].t) {
      c[id] = { v: !!v, t };
      changed = true;
    }
  }
  for (const [id, [text, t, del]] of Object.entries(snap.u ?? {})) {
    if (!u[id] || t > u[id].t) {
      u[id] = { text, t, del: !!del };
      changed = true;
    }
  }
  return { checked: c, custom: u, changed };
}

/** Czy lokalnie jest coś, czego przekaźnik jeszcze nie widział (albo widział starszą wersję). */
function hasNewerThan(remote: Snapshot) {
  const ahead = (local: Record<string, { t: number }>, rem: Record<string, unknown[]>) =>
    Object.entries(local).some(([id, e]) => !rem[id] || e.t > (rem[id][1] as number));
  return ahead(state.checked, remote.c) || ahead(state.custom, remote.u);
}

/* ---------- przekaźnik (ntfy.sh, bez kont i logowania) ---------- */

let remoteSeen: Snapshot = { c: {}, u: {} };
let lastRemoteAt = 0;
let source: EventSource | null = null;
let publishTimer: number | undefined;

function absorb(message: string, time: number) {
  let snap: Snapshot;
  try {
    snap = JSON.parse(message) as Snapshot;
  } catch {
    return;
  }
  lastRemoteAt = Math.max(lastRemoteAt, time * 1000);
  const seen = fromSnapshot(remoteSeen);
  const seenMerged = mergeSnapshot(seen.checked, seen.custom, snap);
  remoteSeen = toSnapshot(seenMerged.checked, seenMerged.custom);
  const merged = mergeSnapshot(state.checked, state.custom, snap);
  if (merged.changed) {
    set({ checked: merged.checked, custom: merged.custom });
    persist();
  }
}

async function publish() {
  const topic = state.topic;
  if (!topic) return;
  if (!navigator.onLine) {
    set({ status: "offline" });
    return;
  }
  const snap = toSnapshot(state.checked, state.custom);
  let body = JSON.stringify(snap);
  if (body.length > 3800) {
    // Limit wiadomości przekaźnika ok. 4 KB: najpierw pomijamy usunięte punkty i odznaczone pozycje.
    snap.u = Object.fromEntries(Object.entries(snap.u).filter(([, e]) => !e[2]));
    body = JSON.stringify(snap);
  }
  if (body.length > 3800) {
    snap.c = Object.fromEntries(Object.entries(snap.c).filter(([, e]) => e[0]));
    body = JSON.stringify(snap);
  }
  try {
    const res = await fetch(`${RELAY}/${topic}`, { method: "POST", body });
    if (!res.ok) throw new Error(String(res.status));
    remoteSeen = snap;
    lastRemoteAt = Date.now();
    set({ status: "synced", syncedAt: Date.now() });
  } catch {
    set({ status: navigator.onLine ? "error" : "offline" });
  }
}

function schedulePublish(delay = 600) {
  window.clearTimeout(publishTimer);
  publishTimer = window.setTimeout(publish, delay);
}

async function pull() {
  const topic = state.topic;
  if (!topic) return;
  if (!navigator.onLine) {
    set({ status: "offline" });
    return;
  }
  if (state.status !== "synced") set({ status: "connecting" });
  try {
    const res = await fetch(`${RELAY}/${topic}/json?poll=1&since=all`);
    if (!res.ok) throw new Error(String(res.status));
    const text = await res.text();
    for (const line of text.split("\n")) {
      if (!line.trim()) continue;
      const ev = JSON.parse(line) as { event: string; message?: string; time: number };
      if (ev.event === "message" && ev.message) absorb(ev.message, ev.time);
    }
    set({ status: "synced", syncedAt: Date.now() });
    if (hasNewerThan(remoteSeen) || Date.now() - lastRemoteAt > REPUBLISH_MS) schedulePublish(0);
  } catch {
    set({ status: navigator.onLine ? "error" : "offline" });
  }
}

function listen() {
  source?.close();
  source = null;
  const topic = state.topic;
  if (!topic || !("EventSource" in window)) return;
  source = new EventSource(`${RELAY}/${topic}/sse`);
  source.onmessage = (e) => {
    try {
      const ev = JSON.parse(e.data) as { event: string; message?: string; time: number };
      if (ev.event !== "message" || !ev.message) return;
      absorb(ev.message, ev.time);
      set({ status: "synced", syncedAt: Date.now() });
      if (hasNewerThan(remoteSeen)) schedulePublish();
    } catch {
      /* uszkodzona wiadomość */
    }
  };
}

let started = false;
function startSync() {
  if (started) return;
  started = true;
  window.addEventListener("online", () => {
    pull();
    listen();
  });
  window.addEventListener("offline", () => set({ status: "offline" }));
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") pull();
  });
  if (state.topic) {
    pull();
    listen();
  }
}

/* ---------- akcje ---------- */

function touched() {
  persist();
  if (state.topic) schedulePublish();
}

export function toggleItem(id: string) {
  set({ checked: { ...state.checked, [id]: { v: !state.checked[id]?.v, t: Date.now() } } });
  touched();
}

export function addCustomItem(text: string) {
  const t = text.trim().slice(0, 140);
  if (!t) return;
  const id = `custom-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
  set({ custom: { ...state.custom, [id]: { text: t, t: Date.now() } } });
  touched();
}

export function removeCustomItem(id: string) {
  const entry = state.custom[id];
  if (!entry) return;
  set({ custom: { ...state.custom, [id]: { ...entry, t: Date.now(), del: true } } });
  touched();
}

export function createSharedList() {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  const topic = `laos-${Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")}`;
  save(TOPIC_KEY, topic);
  set({ topic, status: "connecting" });
  remoteSeen = { c: {}, u: {} };
  publish();
  listen();
}

export function leaveSharedList() {
  source?.close();
  source = null;
  save(TOPIC_KEY, null);
  set({ topic: null, status: "off", syncedAt: null });
}

export function shareLink(topic: string) {
  return `${window.location.origin}${window.location.pathname}?lista=${topic}`;
}

export function useSyncState() {
  const s = useSyncExternalStore(subscribe, () => state);
  return { topic: s.topic, status: s.status, syncedAt: s.syncedAt };
}

let fetched = false;

export function useChecklist(planId: string) {
  const s = useSyncExternalStore(subscribe, () => state);

  useEffect(() => {
    startSync();
    if (fetched) return;
    fetched = true;
    fetch(`${import.meta.env.BASE_URL}data/checklist.json`)
      .then((r) => r.json() as Promise<{ groups: ChecklistGroup[] }>)
      .then(({ groups }) => set({ groups }))
      .catch(() => {
        fetched = false;
      });
  }, []);

  const checked: Record<string, boolean> = Object.fromEntries(Object.entries(s.checked).map(([id, e]) => [id, e.v]));
  const groups = s.groups
    .map((g) => ({ ...g, items: g.items.filter((i) => !i.plans || i.plans.includes(planId)) }))
    .filter((g) => g.items.length);
  const custom = Object.entries(s.custom)
    .filter(([, e]) => !e.del)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([id, e]) => ({ id, text: e.text, custom: true }));
  if (custom.length) groups.push({ title: "Moje", items: custom });

  const all = groups.flatMap((g) => g.items);
  const done = all.filter((i) => checked[i.id]).length;

  return { groups, checked, done, total: all.length };
}
