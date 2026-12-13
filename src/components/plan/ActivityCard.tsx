import type { PlaceBlock } from "../../types/trip";
import { TripImage } from "../shared/TripImage";
import { PlaceGallery } from "../shared/PlaceGallery";
import { typeLabel } from "../../utils/constants";
import { markerColor, resolveMarkerKind } from "../../utils/mapMarkers";
import { formatRatings, getUniquePlaceImages } from "../../utils/place";
import { GoogleMapsLink } from "../shared/GoogleMapsLink";
import { RatingBadges } from "../shared/RatingBadges";

interface Props {
  block: PlaceBlock;
  number?: number;
  expanded: boolean;
  onToggle: () => void;
}

export function ActivityCard({ block, number, expanded, onToggle }: Props) {
  const color = markerColor(resolveMarkerKind(block));
  const images = getUniquePlaceImages(block);
  const thumb = block.imageUrl ?? images[0];
  const ratings = formatRatings(block.ratings);

  return (
    <article
      className={`rounded-xl bg-white shadow-sm border-2 transition-colors overflow-hidden ${
        expanded ? "border-ocean bg-sand-dark/40" : "border-transparent hover:bg-sand-dark"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        className="w-full text-left p-3 flex gap-3 items-start"
      >
        {thumb && !expanded ? (
          <span className="relative shrink-0">
            <TripImage
              src={thumb}
              fallbacks={images.filter((u) => u !== thumb)}
              alt=""
              className="w-16 h-16 rounded-lg object-cover bg-sand-dark"
              loading="lazy"
            />
            {number ? (
              <span
                className="absolute -top-1.5 -left-1.5 w-6 h-6 rounded-full text-white text-xs font-bold flex items-center justify-center ring-2 ring-white"
                style={{ background: color }}
              >
                {number}
              </span>
            ) : null}
          </span>
        ) : (
          <span
            className="w-8 h-8 rounded-lg shrink-0 flex items-center justify-center text-ocean text-lg font-bold bg-white shadow-sm"
            aria-hidden
          >
            {expanded ? "−" : "+"}
          </span>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5 flex-wrap">
            <span className="text-[10px] font-bold uppercase tracking-wide text-gray-400">
              {expanded && number ? `${number}. ` : ""}
              {typeLabel(block.type)}
            </span>
            {block.price ? (
              <span className="ml-auto text-xs bg-sand-dark px-2 py-0.5 rounded-full">
                {block.price}
              </span>
            ) : null}
          </div>
          <h3 className="font-semibold text-gray-900 leading-tight">{block.name}</h3>
          {!expanded ? (
            <>
              <p className="text-sm text-gray-500 line-clamp-1">{block.address}</p>
              {block.hours ? <p className="text-xs text-gray-400 line-clamp-1">🕒 {block.hours}</p> : null}
              {ratings ? (
                <p className="text-xs text-ocean font-medium mt-0.5">{ratings}</p>
              ) : null}
            </>
          ) : null}
        </div>
      </button>

      {expanded ? (
        <div className="px-3 pb-3 pt-0 border-t border-gray-100 space-y-3">
          <PlaceGallery place={block} />
          <div>
            <p className="text-sm text-gray-500">{block.address}</p>
            <div className="mt-1">
              <GoogleMapsLink place={block} variant="inline" />
            </div>
            <div className="mt-2">
              <RatingBadges ratings={block.ratings} />
            </div>
            <p className="text-sm text-gray-700 mt-3 leading-relaxed">{block.description}</p>
            {block.hours ? (
              <p className="text-xs text-gray-500 mt-2">🕒 {block.hours}</p>
            ) : null}
            <GoogleMapsLink place={block} />
          </div>
        </div>
      ) : null}
    </article>
  );
}
