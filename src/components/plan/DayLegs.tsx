import type { Leg } from "../../types/trip";

const ICON: Record<Leg["mode"], string> = { plane: "✈", train: "🚆", car: "🚐", boat: "⛴" };

export function DayLegs({ legs }: { legs: Leg[] }) {
  if (!legs.length) return null;

  return (
    <ol className="mb-3 space-y-2">
      {legs.map((leg, i) => (
        <li key={i} className="rounded-xl bg-white border border-gray-200 shadow-sm p-3">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 shrink-0 rounded-full bg-ocean/10 text-ocean flex items-center justify-center text-lg" aria-hidden>
              {ICON[leg.mode]}
            </span>
            <div className="flex-1 min-w-0 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
              <div className="min-w-0">
                <p className={`font-bold text-gray-900 truncate ${leg.mode === "plane" ? "text-lg" : "text-sm"}`}>{leg.from}</p>
                {leg.dep ? <p className="text-xs font-semibold text-ocean">{leg.dep}</p> : null}
              </div>
              <span className="text-gray-300 text-lg" aria-hidden>
                →
              </span>
              <div className="min-w-0 text-right">
                <p className={`font-bold text-gray-900 truncate ${leg.mode === "plane" ? "text-lg" : "text-sm"}`}>{leg.to}</p>
                {leg.arr ? <p className="text-xs font-semibold text-ocean">{leg.arr}</p> : null}
              </div>
            </div>
          </div>
          {leg.code || leg.info ? (
            <p className="mt-2 text-xs text-gray-600">
              {leg.code ? <span className="font-semibold text-gray-800">{leg.code}</span> : null}
              {leg.code && leg.info ? " · " : ""}
              {leg.info}
            </p>
          ) : null}
          {leg.note ? <p className="mt-1 text-xs text-amber-800 bg-amber-50 rounded-md px-2 py-1">{leg.note}</p> : null}
        </li>
      ))}
    </ol>
  );
}
