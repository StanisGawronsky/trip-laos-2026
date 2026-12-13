import type { Ratings } from "../../types/trip";

interface Props {
  ratings?: Ratings | null;
  compact?: boolean;
}

export function RatingBadges({ ratings, compact }: Props) {
  if (!ratings) {
    return compact ? null : (
      <p className="text-sm text-gray-400">Brak ocen</p>
    );
  }

  const items: { key: string; label: string; cls: string }[] = [];
  if (ratings.google)
    items.push({ key: "g", label: `Google ${ratings.google}`, cls: "rating-badge google" });
  if (ratings.tripadvisor)
    items.push({
      key: "ta",
      label: `TripAdvisor ${ratings.tripadvisor}`,
      cls: "rating-badge tripadvisor",
    });
  if (ratings.booking)
    items.push({
      key: "b",
      label: `Booking ${ratings.booking}`,
      cls: "rating-badge booking",
    });

  if (!items.length) {
    return compact ? null : (
      <p className="text-sm text-gray-400">Brak ocen</p>
    );
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <span
          key={item.key}
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${item.cls}`}
        >
          {item.label}
        </span>
      ))}
    </div>
  );
}
