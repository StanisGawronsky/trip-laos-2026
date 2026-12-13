import { useEffect } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { useTrip } from "../../context/TripContext";
import { attractionsLabel, dayChipDate } from "../../utils/days";
import { ChecklistSection } from "./ChecklistSection";
import { OfflineSection } from "./OfflineSection";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function PlanDrawer({ open, onClose }: Props) {
  const { trip, plans, planId, switchPlan, lastDayIndex, setActivePlaceId } = useTrip();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const match = pathname.match(/^\/plan\/(\d+)/);
  const currentDay = match ? Number(match[1]) : lastDayIndex;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const goDay = (i: number) => {
    setActivePlaceId(null);
    navigate({ pathname: `/plan/${i}`, search: "" });
    onClose();
  };

  const pickPlan = (id: string) => {
    if (id !== planId) {
      switchPlan(id);
      navigate({ pathname: `/plan/${currentDay}`, search: "" });
    }
    onClose();
  };

  return createPortal(
    <div className={`fixed inset-0 z-[3000] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div
        className={`absolute inset-0 bg-black/40 transition-opacity duration-200 ${open ? "opacity-100" : "opacity-0"}`}
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-label="Menu planu"
        className={`absolute inset-y-0 left-0 w-[86%] max-w-sm bg-sand shadow-2xl flex flex-col transition-transform duration-200 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{ paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="flex items-center justify-between px-4 py-3 bg-ocean text-white">
          <p className="font-bold">Plan wyjazdu</p>
          <button type="button" onClick={onClose} className="w-9 h-9 rounded-full hover:bg-white/15 text-xl" aria-label="Zamknij menu">
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {plans.length > 1 ? (
          <section>
            <h2 className="text-[11px] font-bold uppercase tracking-wide text-gray-500 mb-2">Wariant</h2>
            <div className="space-y-2">
              {plans.map((p) => {
                const active = p.id === planId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => pickPlan(p.id)}
                    className={`w-full text-left rounded-xl border-2 p-3 transition-colors ${
                      active ? "border-ocean bg-white shadow-md" : "border-gray-200 bg-white/70 hover:border-ocean/50"
                    }`}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-bold text-gray-900">{p.name}</span>
                      {active ? (
                        <span className="rounded-full bg-ocean text-white text-[10px] font-bold px-2 py-0.5">wybrany</span>
                      ) : null}
                    </span>
                    <span className="block text-xs text-gray-600 mt-1">{p.route}</span>
                    <span className="block text-xs text-gray-400 mt-0.5">{p.travel}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-gray-400 mt-2">Po zmianie wariantu zostajecie na tym samym dniu, więc łatwo porównać plany.</p>
          </section>
          ) : null}

          <ChecklistSection planId={planId} />

          <section>
            <h2 className="text-[11px] font-bold uppercase tracking-wide text-gray-500 mb-2">Dni</h2>
            <ol className="rounded-xl bg-white border border-gray-200 divide-y divide-gray-100 overflow-hidden">
              {trip.days.map((d, i) => {
                const chip = dayChipDate(d);
                const title = (d.label.split(" · ").slice(1).join(" · ") || d.short) ?? "";
                const active = i === currentDay;
                return (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => goDay(i)}
                      className={`w-full text-left px-3 py-2.5 flex items-center gap-3 ${active ? "bg-ocean/10" : "hover:bg-sand"}`}
                    >
                      <span className={`w-12 shrink-0 text-xs font-bold ${active ? "text-ocean" : "text-gray-500"}`}>
                        {chip ? chip.date : i + 1}
                        <span className="block text-[10px] font-semibold uppercase text-gray-400">{chip?.weekday}</span>
                      </span>
                      <span className="min-w-0">
                        <span className={`block text-sm font-semibold truncate ${active ? "text-ocean" : "text-gray-900"}`}>{title}</span>
                        <span className="block text-[11px] text-gray-500">
                          {d.blocks.length ? attractionsLabel(d.blocks.length) : "podróż"}
                          {d.stay ? ` · 🛏 ${d.stay.name}` : ""}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>

          <OfflineSection />
        </div>
      </aside>
    </div>,
    document.body
  );
}
