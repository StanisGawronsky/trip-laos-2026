import type { FoodSpot } from "../../types/trip";

const MEAL_STYLE: Record<string, string> = {
  Śniadanie: "bg-amber-100 text-amber-800",
  Lunch: "bg-emerald-100 text-emerald-800",
  Kolacja: "bg-rose-100 text-rose-800",
  Kawa: "bg-stone-200 text-stone-800",
  "Street food": "bg-orange-100 text-orange-800",
};

interface Props {
  food: FoodSpot[];
  note?: string;
  activeId: string | null;
  onSelect: (id: string) => void;
}

export function FoodSection({ food, note, activeId, onSelect }: Props) {
  if (!food.length && !note) return null;

  return (
    <section className="mt-5">
      <h3 className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-2">
        <span aria-hidden>🍽</span> Gdzie zjeść
      </h3>
      {note ? <p className="text-sm text-gray-600 mb-2">{note}</p> : null}
      <div className="space-y-2">
        {food.map((f) => {
          const active = activeId === f.id;
          const hasPin = f.lat != null && f.lng != null;
          return (
            <article
              key={f.id}
              className={`rounded-xl bg-white border-2 p-3 transition-colors ${active ? "border-orange-400" : "border-transparent shadow-sm"}`}
            >
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${MEAL_STYLE[f.meal] ?? "bg-gray-100 text-gray-700"}`}>
                  {f.meal}
                </span>
                {f.price ? <span className="text-xs font-semibold text-gray-400">{f.price}</span> : null}
              </div>
              <h4 className="font-semibold text-gray-900 mt-1 leading-tight">{f.name}</h4>
              {f.hours ? (
                <p className="text-xs text-gray-700 mt-0.5">
                  🕒 {f.hours}
                  {f.hoursApprox ? <span className="ml-1 text-gray-400">(orientacyjnie)</span> : null}
                </p>
              ) : null}
              <p className="text-sm text-gray-600 mt-1 leading-snug">{f.description}</p>
              <div className="flex gap-4 mt-2 text-xs font-semibold">
                {hasPin ? (
                  <button type="button" onClick={() => onSelect(f.id)} className="text-orange-700 hover:underline">
                    Pokaż na mapie
                  </button>
                ) : null}
                {f.googleMapsUrl ? (
                  <a href={f.googleMapsUrl} target="_blank" rel="noreferrer" className="text-orange-700 hover:underline">
                    Google Maps →
                  </a>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
      {food.length ? (
        <p className="mt-2 text-[11px] text-gray-400">
          Godziny w okresie świąt (24–26.12, 1.01) mogą się różnić. Przed wyjściem sprawdźcie je w Google Maps.
        </p>
      ) : null}
    </section>
  );
}
