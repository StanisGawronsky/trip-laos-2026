import { useEffect, useState } from "react";
import { useTrip } from "../../context/TripContext";
import { collectImageUrls, countCachedImages, downloadImages, useOnline, useServiceWorkerReady } from "../../utils/offline";

export function OfflineSection() {
  const { plans } = useTrip();
  const ready = useServiceWorkerReady();
  const online = useOnline();
  const [urls, setUrls] = useState<string[]>([]);
  const [cached, setCached] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!plans.length) return;
    collectImageUrls(plans)
      .then(async (u) => {
        setUrls(u);
        setCached(await countCachedImages(u));
      })
      .catch(() => undefined);
  }, [plans]);

  const allSaved = urls.length > 0 && cached >= urls.length;

  const download = async () => {
    setBusy(true);
    const missing = urls.length - cached;
    let base = cached;
    await downloadImages(urls, (n) => setCached(Math.min(urls.length, base + Math.round((n / urls.length) * missing))));
    base = await countCachedImages(urls);
    setCached(base);
    setBusy(false);
  };

  return (
    <section>
      <h2 className="text-[11px] font-bold uppercase tracking-wide text-gray-500 mb-2">Offline</h2>
      <div className="rounded-xl bg-white border border-gray-200 p-3 space-y-2 text-sm">
        <p className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${ready ? "bg-emerald-500" : "bg-gray-300"}`} />
          {ready ? "Plan, dni i lista działają bez internetu" : "Tryb offline włączy się po ponownym otwarciu aplikacji"}
        </p>
        <p className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${allSaved ? "bg-emerald-500" : "bg-amber-400"}`} />
          Zdjęcia zapisane: {cached}/{urls.length || "…"}
        </p>
        {!allSaved ? (
          <button
            type="button"
            onClick={download}
            disabled={busy || !online || !ready || !urls.length}
            className="w-full rounded-lg bg-ocean text-white font-semibold py-2.5 disabled:opacity-40"
          >
            {busy ? "Zapisuję zdjęcia…" : `Zapisz zdjęcia na offline (ok. ${Math.max(1, Math.round((urls.length * 0.12)))} MB)`}
          </button>
        ) : null}
        <p className="text-[11px] text-gray-500 leading-snug">
          Mapa zapamiętuje fragmenty, które już oglądaliście. Przed wyjazdem przejrzyjcie na Wi-Fi każdy dzień w widoku „Ten dzień”. Na
          trasy poza miastami pobierzcie też obszary offline w Google Maps. Na iPhonie: Udostępnij → „Do ekranu początkowego”.
        </p>
      </div>
    </section>
  );
}
