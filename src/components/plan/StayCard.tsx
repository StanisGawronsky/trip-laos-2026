import { useEffect, useState } from "react";
import type { Stay } from "../../types/trip";
import { TripImage } from "../shared/TripImage";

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
  const images = stay.images ?? [];
  const [idx, setIdx] = useState(0);
  const [details, setDetails] = useState(false);
  const current = images[idx];

  useEffect(() => setIdx(0), [stay.name]);

  return (
    <div
      className={`mt-4 rounded-xl border-2 overflow-hidden ${
        pending ? "border-dashed border-gray-300 bg-white/60" : "border-indigo-200 bg-indigo-50/60"
      } ${active ? "ring-2 ring-indigo-400" : ""}`}
    >
      {current ? (
        <figure className="bg-indigo-950/5">
          <div className="relative aspect-[16/9] overflow-hidden">
            <TripImage src={current.url} alt={current.caption} className="w-full h-full object-cover" loading="lazy" />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-3 pt-6 pb-2 text-white">
              <span className="block text-xs font-semibold leading-tight">{current.caption}</span>
              <a href={current.page} target="_blank" rel="noreferrer" className="block text-[10px] text-white/75 hover:underline">
                Fot. {current.credit}
              </a>
            </figcaption>
          </div>
          {images.length > 1 ? (
            <div data-noswipe className="flex gap-1.5 p-1.5 overflow-x-auto no-scrollbar" role="listbox" aria-label="Zdjęcia okolicy noclegu">
              {images.map((im, i) => (
                <button
                  key={im.url}
                  type="button"
                  role="option"
                  aria-selected={i === idx}
                  onClick={() => setIdx(i)}
                  className={`shrink-0 w-16 h-11 rounded-md overflow-hidden border-2 ${i === idx ? "border-indigo-500" : "border-transparent opacity-70"}`}
                >
                  <TripImage src={im.url} alt={im.caption} className="w-full h-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          ) : null}
        </figure>
      ) : null}

      <div className="p-3 flex gap-3 items-start">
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
          {stay.description ? <p className="text-sm text-gray-700 mt-2 leading-snug">{stay.description}</p> : null}

          {stay.facts?.length || stay.walks?.length ? (
            <>
              <button
                type="button"
                onClick={() => setDetails((v) => !v)}
                className="mt-2 text-xs font-semibold text-indigo-700"
                aria-expanded={details}
              >
                {details ? "Ukryj szczegóły ▲" : "Szczegóły i odległości ▼"}
              </button>
              {details ? (
                <div className="mt-2 space-y-2">
                  {stay.facts?.length ? (
                    <ul className="flex flex-wrap gap-1.5">
                      {stay.facts.map((f) => (
                        <li key={f} className="rounded-full bg-white border border-indigo-100 px-2 py-0.5 text-[11px] text-gray-700">
                          {f}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {stay.walks?.length ? (
                    <ul className="text-xs text-gray-600 space-y-0.5">
                      {stay.walks.map((w) => (
                        <li key={w}>🚶 {w}</li>
                      ))}
                    </ul>
                  ) : null}
                  {stay.source ? <p className="text-[10px] text-gray-400">{stay.source}</p> : null}
                </div>
              ) : null}
            </>
          ) : null}

          <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-xs font-semibold">
            {hasPin ? (
              <button type="button" onClick={onSelect} className="text-indigo-700 hover:underline">
                Pokaż na mapie
              </button>
            ) : null}
            {stay.photosUrl ? (
              <a href={stay.photosUrl} target="_blank" rel="noreferrer" className="text-indigo-700 hover:underline">
                Zdjęcia hotelu →
              </a>
            ) : mapsUrl ? (
              <a href={mapsUrl} target="_blank" rel="noreferrer" className="text-indigo-700 hover:underline">
                Google Maps →
              </a>
            ) : null}
          </div>
          {images.length ? <p className="text-[10px] text-gray-400 mt-1.5">Zdjęcia pokazują okolicę hotelu (Wikimedia Commons).</p> : null}
        </div>
      </div>
    </div>
  );
}
