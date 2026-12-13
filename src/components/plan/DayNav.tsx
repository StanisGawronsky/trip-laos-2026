import { useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTrip } from "../../context/TripContext";
import { dayChipDate, todayIndex } from "../../utils/days";

interface Props {
  className?: string;
}

export function DayNav({ className = "" }: Props) {
  const { trip, setActivePlaceId } = useTrip();
  const { dayIndex: dayIndexStr } = useParams();
  const navigate = useNavigate();
  const dayIndex = Math.max(0, parseInt(dayIndexStr ?? "0", 10) || 0);
  const total = trip.days.length;
  const today = todayIndex(trip);
  const stripRef = useRef<HTMLDivElement>(null);

  const selectDay = (i: number) => {
    if (i < 0 || i >= total) return;
    setActivePlaceId(null);
    navigate({ pathname: `/plan/${i}`, search: "" });
  };

  const didInitialScroll = useRef(false);
  useEffect(() => {
    const strip = stripRef.current;
    const el = strip?.querySelector<HTMLElement>(`[data-day="${dayIndex}"]`);
    if (!strip || !el) return;
    const behavior: ScrollBehavior = didInitialScroll.current ? "smooth" : "auto";
    didInitialScroll.current = true;
    const raf = requestAnimationFrame(() => {
      const left = el.offsetLeft - strip.offsetLeft - (strip.clientWidth - el.clientWidth) / 2;
      strip.scrollTo({ left, behavior });
    });
    return () => cancelAnimationFrame(raf);
  }, [dayIndex]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && /input|textarea|select/i.test(t.tagName)) return;
      if (e.key === "ArrowLeft") selectDay(dayIndex - 1);
      if (e.key === "ArrowRight") selectDay(dayIndex + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (total === 0) return null;

  const arrow =
    "hidden md:flex shrink-0 w-8 h-14 items-center justify-center rounded-xl bg-white border border-gray-200 text-ocean text-xl font-bold disabled:opacity-30 hover:bg-sand-dark";

  return (
    <div data-noswipe className={`flex items-center gap-1.5 ${className}`}>
      <button type="button" onClick={() => selectDay(dayIndex - 1)} disabled={dayIndex <= 0} className={arrow} aria-label="Poprzedni dzień">
        ‹
      </button>
      <div ref={stripRef} className="flex gap-2 overflow-x-auto flex-1 py-1 px-0.5 no-scrollbar">
        {trip.days.map((day, i) => {
          const chip = dayChipDate(day);
          const active = i === dayIndex;
          return (
            <button
              key={i}
              data-day={i}
              type="button"
              onClick={() => selectDay(i)}
              title={day.label}
              aria-current={active ? "date" : undefined}
              className={`relative shrink-0 min-w-[5.25rem] px-2.5 py-1.5 rounded-xl border-2 text-left leading-tight transition-all ${
                active
                  ? "bg-ocean border-ocean text-white shadow-md shadow-ocean/30"
                  : "bg-white border-gray-200 text-gray-900 hover:border-ocean/50"
              }`}
            >
              <span className={`flex items-baseline gap-1 text-[11px] font-semibold ${active ? "text-white/85" : "text-gray-500"}`}>
                <span className="uppercase">{chip ? chip.weekday : ""}</span>
                <span>{chip ? chip.date : `Dzień ${i + 1}`}</span>
              </span>
              <span className="block text-[13px] font-bold truncate max-w-[7rem]">{day.short ?? `Dzień ${i + 1}`}</span>
              {today === i ? (
                <span className="absolute -top-1 -right-1 rounded-full bg-coral text-white text-[9px] font-bold px-1.5 py-px">dziś</span>
              ) : null}
            </button>
          );
        })}
      </div>
      <button type="button" onClick={() => selectDay(dayIndex + 1)} disabled={dayIndex >= total - 1} className={arrow} aria-label="Następny dzień">
        ›
      </button>
    </div>
  );
}
