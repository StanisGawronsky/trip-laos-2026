import { useState } from "react";
import { createSharedList, leaveSharedList, shareLink, useSyncState } from "../../utils/checklist";

function time(ts: number | null) {
  return ts ? new Date(ts).toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" }) : "";
}

export function SyncBar() {
  const { topic, status, syncedAt } = useSyncState();
  const [copied, setCopied] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);

  if (!topic) {
    return (
      <div className="rounded-xl border-2 border-dashed border-ocean/40 bg-white p-3 mb-3">
        <p className="text-sm font-semibold text-gray-900">Lista tylko na tym telefonie</p>
        <p className="text-xs text-gray-500 mt-0.5">Połączcie telefony, żeby odhaczenia widziała druga osoba. Bez logowania.</p>
        <button type="button" onClick={createSharedList} className="mt-2 w-full rounded-lg bg-ocean text-white text-sm font-semibold py-2">
          Utwórz wspólną listę
        </button>
      </div>
    );
  }

  const link = shareLink(topic);
  const share = async () => {
    const data = { title: "Wspólna lista: Laos", text: "Otwórz, żeby połączyć listę do odhaczania:", url: link };
    if (navigator.share) {
      try {
        await navigator.share(data);
        return;
      } catch {
        /* anulowane: spróbuj skopiować */
      }
    }
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("Skopiuj link:", link);
    }
  };

  const dot =
    status === "synced" ? "bg-emerald-500" : status === "connecting" ? "bg-amber-400 animate-pulse" : status === "offline" ? "bg-gray-400" : "bg-rose-500";
  const label =
    status === "synced"
      ? `Wspólna lista · zsynchronizowano ${time(syncedAt)}`
      : status === "connecting"
        ? "Wspólna lista · łączę…"
        : status === "offline"
          ? "Wspólna lista · offline, zmiany wyślą się później"
          : "Wspólna lista · błąd połączenia, spróbuję ponownie";

  return (
    <div className="rounded-xl bg-white border border-gray-200 p-3 mb-3">
      <p className="flex items-center gap-2 text-xs font-semibold text-gray-700">
        <span className={`w-2.5 h-2.5 shrink-0 rounded-full ${dot}`} />
        {label}
      </p>
      <div className="flex gap-2 mt-2">
        <button type="button" onClick={share} className="flex-1 rounded-lg bg-ocean text-white text-sm font-semibold py-2">
          {copied ? "Skopiowano link ✓" : "Wyślij link drugiej osobie"}
        </button>
        {confirmLeave ? (
          <button
            type="button"
            onClick={() => {
              leaveSharedList();
              setConfirmLeave(false);
            }}
            className="rounded-lg border border-rose-300 text-rose-600 text-xs font-semibold px-2"
          >
            Na pewno?
          </button>
        ) : (
          <button type="button" onClick={() => setConfirmLeave(true)} className="rounded-lg border border-gray-300 text-gray-500 text-xs px-2">
            Odłącz
          </button>
        )}
      </div>
      <p className="text-[11px] text-gray-400 mt-2">
        Druga osoba otwiera link raz i od tej pory widzicie te same odhaczenia. Bez internetu zmiany czekają i wysyłają się same.
      </p>
    </div>
  );
}
