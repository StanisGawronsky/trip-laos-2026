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

const CHECKED_KEY = "trip-checklist";
const CUSTOM_KEY = "trip-checklist-custom";

interface State {
  groups: ChecklistGroup[];
  checked: Record<string, boolean>;
  custom: ChecklistItem[];
}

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
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* tryb prywatny */
  }
}

let state: State = { groups: [], checked: load(CHECKED_KEY, {}), custom: load(CUSTOM_KEY, []) };
let fetched = false;
const listeners = new Set<() => void>();

function set(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function toggleItem(id: string) {
  const checked = { ...state.checked, [id]: !state.checked[id] };
  save(CHECKED_KEY, checked);
  set({ checked });
}

export function addCustomItem(text: string) {
  const t = text.trim();
  if (!t) return;
  const custom = [...state.custom, { id: `custom-${Date.now()}`, text: t, custom: true }];
  save(CUSTOM_KEY, custom);
  set({ custom });
}

export function removeCustomItem(id: string) {
  const custom = state.custom.filter((c) => c.id !== id);
  const { [id]: _removed, ...checked } = state.checked;
  save(CUSTOM_KEY, custom);
  save(CHECKED_KEY, checked);
  set({ custom, checked });
}

export function useChecklist(planId: string) {
  const s = useSyncExternalStore(subscribe, () => state);

  useEffect(() => {
    if (fetched) return;
    fetched = true;
    fetch(`${import.meta.env.BASE_URL}data/checklist.json`)
      .then((r) => r.json() as Promise<{ groups: ChecklistGroup[] }>)
      .then(({ groups }) => set({ groups }))
      .catch(() => {
        fetched = false;
      });
  }, []);

  const groups = s.groups
    .map((g) => ({ ...g, items: g.items.filter((i) => !i.plans || i.plans.includes(planId)) }))
    .filter((g) => g.items.length);
  if (s.custom.length) groups.push({ title: "Moje", items: s.custom });

  const all = groups.flatMap((g) => g.items);
  const done = all.filter((i) => s.checked[i.id]).length;

  return { groups, checked: s.checked, done, total: all.length };
}
