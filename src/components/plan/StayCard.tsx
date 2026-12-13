import type { Stay } from "../../types/trip";

interface Props {
  stay: Stay;
  active: boolean;
  onSelect: () => void;
}

export function StayCard({ stay, active, onSelect }: Props) {
  const hasPin = stay.lat != null && stay.lng != null;
  const mapsUrl = stay.address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${stay.name}, ${stay.address}`)}`
    : null;
  const pending = stay.confirmed === false;

  return (
    <div
      className={`mt-4 rounded-xl border-2 p-3 flex gap-3 items-start ${
        pending ? "border-dashed border-gray-300 bg-white/60" : "border-indigo-200 bg-indigo-50/60"
      } ${active ? "ring-2 ring-indigo-400" : ""}`}
    >
      <span className="w-9 h-9 shrink-0 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-lg" aria-hidden>
        🛏
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-bold uppercase tracking-wide text-indigo-700">
          Nocleg{pending ? " · do uzupełnienia" : ""}
        </p>
        <p className="font-semibold text-gray-900 leading-tight">{stay.name}</p>
        {stay.address ? <p className="text-xs text-gray-500">{stay.address}</p> : null}
        {stay.note ? <p className="text-xs text-gray-600 mt-1">{stay.note}</p> : null}
        <div className="flex gap-3 mt-1.5 text-xs font-semibold">
          {hasPin ? (
            <button type="button" onClick={onSelect} className="text-indigo-700 hover:underline">
              Pokaż na mapie
            </button>
          ) : null}
          {mapsUrl ? (
            <a href={mapsUrl} target="_blank" rel="noreferrer" className="text-indigo-700 hover:underline">
              Google Maps →
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}
