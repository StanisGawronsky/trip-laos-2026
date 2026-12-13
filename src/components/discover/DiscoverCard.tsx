import type { DiscoveredPlace } from "../../types/trip";
import { formatRatings, getUniquePlaceImages } from "../../utils/place";
import { CategoryPill } from "../shared/CategoryPill";
import { TripImage } from "../shared/TripImage";
import { PlaceGallery } from "../shared/PlaceGallery";
import { GoogleMapsLink } from "../shared/GoogleMapsLink";
import { RatingBadges } from "../shared/RatingBadges";

interface Props {
  place: DiscoveredPlace;
  expanded: boolean;
  onToggle: () => void;
}

export function DiscoverCard({ place, expanded, onToggle }: Props) {
  const images = getUniquePlaceImages(place);
  const thumb = images[0];
  const ratings = formatRatings(place.ratings);

  return (
    <article
      className={`rounded-xl bg-white shadow-sm border-2 overflow-hidden transition-colors ${
        expanded ? "border-coral bg-sand-dark/40" : "border-transparent hover:bg-sand-dark"
      }`}
    >
      <button type="button" onClick={onToggle} className="w-full text-left">
        {thumb && !expanded ? (
          <TripImage src={thumb} alt="" className="w-full h-28 object-cover" loading="lazy" />
        ) : null}
        <div className="p-3 flex gap-2 items-start">
          {expanded ? (
            <span className="w-7 h-7 rounded-lg shrink-0 flex items-center justify-center text-coral font-bold bg-white shadow-sm">
              −
            </span>
          ) : null}
          <div className="flex-1 min-w-0">
            <CategoryPill category={place.category} />
            <h3 className="font-semibold text-gray-900 mt-1 leading-tight">{place.name}</h3>
            {!expanded ? (
              <>
                <p className="text-xs text-gray-500 line-clamp-1">{place.address}</p>
                {ratings ? (
                  <p className="text-xs text-coral font-medium mt-0.5">{ratings}</p>
                ) : null}
              </>
            ) : null}
          </div>
        </div>
      </button>

      {expanded ? (
        <div className="px-3 pb-3 border-t border-gray-100 space-y-3">
          <PlaceGallery place={place} />
          <div>
            <p className="text-xs text-amber-800 font-semibold uppercase tracking-wide mb-1">
              Z researchu · poza planem
            </p>
            <p className="text-sm text-gray-500">{place.address}</p>
            <div className="mt-1">
              <GoogleMapsLink place={place} variant="inline" />
            </div>
            <div className="mt-2">
              <RatingBadges ratings={place.ratings} />
            </div>
            <p className="text-sm text-gray-700 mt-2 leading-relaxed">{place.description}</p>
            {place.hours ? (
              <p className="text-xs text-gray-500 mt-2">{place.hours}</p>
            ) : null}
            {place.price ? (
              <p className="text-xs text-gray-600 mt-1">{place.price}</p>
            ) : null}
            <GoogleMapsLink place={place} />
          </div>
        </div>
      ) : null}
    </article>
  );
}
