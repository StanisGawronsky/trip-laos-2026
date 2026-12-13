import { useState } from "react";
import { useTrip } from "../../context/TripContext";
import { PlanDrawer } from "./PlanDrawer";
import { useChecklist } from "../../utils/checklist";
import { useOnline } from "../../utils/offline";
import { todayIndex } from "../../utils/days";

function countdown(start?: string, total = 0, today: number | null = null) {
  if (today != null) return `Dzień ${today + 1} z ${total}`;
  if (!start) return null;
  const [y, m, d] = start.split("-").map(Number);
  const now = new Date();
  const days = Math.round((new Date(y, m - 1, d).getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 86400000);
  if (days > 1) return `Wylot za ${days} dni`;
  if (days === 1) return "Wylot jutro";
  return null;
}

export function TripHeader() {
  const { trip, planId } = useTrip();
  const { done, total } = useChecklist(planId);
  const left = total - done;
  const online = useOnline();
  const { meta } = trip;
  const badge = countdown(trip.days[0]?.date, trip.days.length, todayIndex(trip));
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header
      className="shrink-0 bg-ocean md:bg-white text-white md:text-gray-800 md:border-b md:border-gray-200 px-4 py-2.5 z-50"
      style={{ paddingTop: "max(0.625rem, env(safe-area-inset-top))" }}
    >
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className="relative shrink-0 -ml-1 w-10 h-10 rounded-lg flex flex-col items-center justify-center gap-[5px] hover:bg-white/15 md:hover:bg-sand-dark"
          aria-label={`Otwórz menu: wariant, lista do załatwienia${left ? ` (${left} zostało)` : ""}, dni`}
        >
          {left > 0 ? (
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-coral text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-ocean md:ring-white">
              {left}
            </span>
          ) : null}
          <span className="block w-5 h-0.5 rounded bg-current" />
          <span className="block w-5 h-0.5 rounded bg-current" />
          <span className="block w-5 h-0.5 rounded bg-current" />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="text-[15px] md:text-xl font-bold md:text-ocean leading-tight">{meta.destination}</h1>
          <p className="text-xs md:text-sm text-white/80 md:text-gray-500 truncate">
            {meta.dates} · {meta.companions}
          </p>
        </div>
        {!online ? (
          <span className="shrink-0 rounded-full bg-amber-400 text-gray-900 px-2.5 py-1 text-[11px] font-bold">offline</span>
        ) : null}
        {badge ? (
          <span className="shrink-0 rounded-full bg-white/20 md:bg-coral/10 md:text-coral px-3 py-1 text-xs font-bold">{badge}</span>
        ) : null}
        <p className="hidden lg:block text-xs text-gray-500 text-right max-w-xs leading-snug">{meta.preferredTransport}</p>
      </div>
      <PlanDrawer open={menuOpen} onClose={() => setMenuOpen(false)} />
    </header>
  );
}
