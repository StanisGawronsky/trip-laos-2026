import { useTrip } from "../../context/TripContext";
import { categoryLabel } from "../../utils/constants";
import { DiscoverCard } from "./DiscoverCard";

export function DiscoverView() {
  const { trip, activePlaceId, setActivePlaceId } = useTrip();
  const list = trip.discovered ?? [];

  if (!list.length) {
    return (
      <p className="text-sm text-gray-500 py-8 text-center">
        Brak dodatkowych propozycji z researchu.
      </p>
    );
  }

  const byCategory: Record<string, typeof list> = {};
  const order: string[] = [];
  list.forEach((p) => {
    const group = p.city || categoryLabel(p.category || "inne");
    if (!byCategory[group]) {
      byCategory[group] = [];
      order.push(group);
    }
    byCategory[group].push(p);
  });

  return (
    <div className="pb-6">
      <div className="md:hidden mb-3">
        <h2 className="text-lg font-bold text-ocean">Odkryj</h2>
        <p className="text-xs text-gray-500">
          Miejsca z researchu — nie trafiły do planu dnia
        </p>
      </div>
      <p className="hidden md:block text-xs text-gray-500 mb-3">
        Miejsca spoza planu dnia, pogrupowane według miasta. Na mapie włączysz je przyciskiem „Odkryj”.
      </p>
      {order
        .map((cat) => (
          <div key={cat}>
            <h3 className="text-sm font-bold text-ocean mt-4 mb-2 first:mt-0">
              {cat}
            </h3>
            <div className="space-y-2">
              {byCategory[cat].map((place) => {
                const expanded = activePlaceId === place.id;
                return (
                  <DiscoverCard
                    key={place.id}
                    place={place}
                    expanded={expanded}
                    onToggle={() =>
                      setActivePlaceId(expanded ? null : place.id)
                    }
                  />
                );
              })}
            </div>
          </div>
        ))}
    </div>
  );
}
