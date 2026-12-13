import { useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTrip } from "../../context/TripContext";
import { TimePill } from "../shared/TimePill";
import { ActivityCard } from "./ActivityCard";
import { ReturnTransportBanner } from "./ReturnTransportBanner";
import { DaySummaryPanel } from "./DaySummaryPanel";
import { DayLocalTipsPanel } from "./DayLocalTipsPanel";
import { StayCard } from "./StayCard";
import { DayLegs } from "./DayLegs";
import { FoodSection } from "./FoodSection";
import { attractionsLabel, stayPlaceId } from "../../utils/days";

export function PlanView() {
  const { trip, activePlaceId, setActivePlaceId, setLastDayIndex } = useTrip();
  const { dayIndex: dayIndexStr } = useParams();
  const dayIndex = Math.max(0, parseInt(dayIndexStr ?? "0", 10) || 0);
  const day = trip.days[dayIndex];
  const stayId = stayPlaceId(dayIndex);
  const navigate = useNavigate();
  const touch = useRef<{ x: number; y: number } | null>(null);

  const goDay = (i: number) => {
    if (i < 0 || i >= trip.days.length) return;
    setActivePlaceId(null);
    navigate({ pathname: `/plan/${i}`, search: "" });
  };

  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.target as HTMLElement;
    if (t.closest("[data-noswipe], .leaflet-container")) {
      touch.current = null;
      return;
    }
    touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (!touch.current) return;
    const dx = e.changedTouches[0].clientX - touch.current.x;
    const dy = e.changedTouches[0].clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) > 70 && Math.abs(dy) < 50) goDay(dayIndex + (dx < 0 ? 1 : -1));
  };

  useEffect(() => {
    setLastDayIndex(dayIndex);
  }, [dayIndex, setLastDayIndex]);

  useEffect(() => {
    if (!activePlaceId || !day) return;
    const inDay =
      activePlaceId === stayId ||
      day.blocks.some((b) => b.id === activePlaceId) ||
      (day.food ?? []).some((f) => f.id === activePlaceId);
    if (!inDay) setActivePlaceId(null);
  }, [dayIndex, day, activePlaceId, setActivePlaceId, stayId]);

  if (!day) {
    return <p className="text-sm text-gray-500 py-8 text-center">Brak danych planu dla tego dnia.</p>;
  }

  let lastTime = "";
  const afterDash = day.label.split(" — ")[1] ?? day.label;
  const sep = afterDash.indexOf(" · ");
  const dateText = sep >= 0 ? afterDash.slice(0, sep) : "";
  const title = sep >= 0 ? afterDash.slice(sep + 3) : afterDash;
  const count = day.blocks.length;

  return (
    <div className="pb-6" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <p className="text-[11px] font-bold uppercase tracking-wide text-coral">
        Dzień {dayIndex + 1} z {trip.days.length}
        {dateText ? ` · ${dateText}` : ""}
      </p>
      <h2 className="text-xl md:text-2xl font-bold text-gray-900 leading-tight mt-0.5">{title}</h2>
      <div className="flex flex-wrap gap-1.5 mt-2 mb-3 text-xs font-semibold">
        {count ? (
          <span className="rounded-full bg-ocean/10 text-ocean px-2.5 py-1">
            🏛 {attractionsLabel(count)}
          </span>
        ) : null}
        {day.legs?.length ? (
          <span className="rounded-full bg-gray-100 text-gray-700 px-2.5 py-1">
            {day.legs.some((l) => l.mode === "plane") ? "✈ przelot" : "🚐 przejazd"}
          </span>
        ) : null}
        {day.food?.length ? (
          <span className="rounded-full bg-orange-50 text-orange-700 px-2.5 py-1">🍽 {day.food.length} do jedzenia</span>
        ) : null}
        {day.stay ? (
          <span className="rounded-full bg-indigo-50 text-indigo-700 px-2.5 py-1 max-w-full truncate">🛏 {day.stay.name}</span>
        ) : null}
      </div>
      <DayLegs legs={day.legs ?? []} />
      <DaySummaryPanel summary={day.daySummary ?? ""} />
      <DayLocalTipsPanel tips={day.localTips ?? ""} />
      <ReturnTransportBanner transport={day.returnTransport} />

      {day.blocks.length ? (
        <div className="space-y-2 mt-3">
          {day.blocks.map((block, i) => {
            const showPill = block.time !== lastTime;
            if (showPill) lastTime = block.time;
            const expanded = activePlaceId === block.id;
            return (
              <div key={block.id}>
                {showPill ? <TimePill time={block.time} /> : null}
                <ActivityCard
                  block={block}
                  number={i + 1}
                  expanded={expanded}
                  onToggle={() => setActivePlaceId(expanded ? null : block.id)}
                />
              </div>
            );
          })}
        </div>
      ) : day.legs?.length ? null : (
        <p className="mt-3 rounded-lg bg-white/70 border border-gray-200 px-3 py-2 text-sm text-gray-500">
          Dzień w podróży, bez zwiedzania. Na mapie widać całą trasę wyjazdu.
        </p>
      )}

      <FoodSection
        food={day.food ?? []}
        note={day.foodNote}
        activeId={activePlaceId}
        onSelect={(id) => setActivePlaceId(activePlaceId === id ? null : id)}
      />

      {day.stay ? (
        <StayCard
          stay={day.stay}
          active={activePlaceId === stayId}
          onSelect={() => setActivePlaceId(activePlaceId === stayId ? null : stayId)}
        />
      ) : null}

      <div className="md:hidden mt-6 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => goDay(dayIndex - 1)}
          disabled={dayIndex <= 0}
          className="rounded-xl bg-white border border-gray-200 py-3 text-sm font-semibold text-ocean disabled:opacity-30"
        >
          ‹ Poprzedni dzień
        </button>
        <button
          type="button"
          onClick={() => goDay(dayIndex + 1)}
          disabled={dayIndex >= trip.days.length - 1}
          className="rounded-xl bg-ocean py-3 text-sm font-semibold text-white disabled:opacity-30"
        >
          Następny dzień ›
        </button>
      </div>
    </div>
  );
}
