import { useEffect, useState } from "react";
import { getUniquePlaceImages } from "../../utils/place";
import type { PlaceLike } from "../../types/trip";
import { TripImage } from "./TripImage";

interface Props {
  place: PlaceLike;
}

export function PlaceGallery({ place }: Props) {
  const images = getUniquePlaceImages(place);
  const [mainIdx, setMainIdx] = useState(0);

  useEffect(() => {
    setMainIdx(0);
  }, [place.name, images.join("|")]);

  if (!images.length) {
    return (
      <div className="w-full aspect-[4/3] rounded-lg bg-sand-dark flex items-center justify-center text-gray-400 text-sm">
        Brak zdjęć
      </div>
    );
  }

  const primary = images[mainIdx] ?? images[0];

  return (
    <div>
      <div className="w-full aspect-[4/3] md:aspect-[3/2] rounded-lg bg-sand-dark overflow-hidden flex items-center justify-center">
        <TripImage
          src={primary}
          fallbacks={images.filter((_, i) => i !== mainIdx)}
          alt={place.name}
          className="w-full h-full object-contain"
        />
      </div>
      {images.length > 1 ? (
        <div data-noswipe className="flex gap-2 mt-2 overflow-x-auto pb-1" role="listbox" aria-label="Zdjęcia miejsca">
          {images.map((url, i) => (
            <button
              key={`${url}-${i}`}
              type="button"
              role="option"
              aria-selected={i === mainIdx}
              onClick={(e) => {
                e.stopPropagation();
                setMainIdx(i);
              }}
              className={`w-16 h-16 rounded-lg shrink-0 border-2 overflow-hidden bg-sand-dark flex items-center justify-center ${
                i === mainIdx ? "border-ocean ring-2 ring-ocean/30" : "border-gray-200 hover:border-ocean"
              }`}
            >
              <TripImage src={url} alt="" className="w-full h-full object-contain" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
