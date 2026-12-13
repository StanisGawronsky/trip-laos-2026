import type { PlaceLike } from "../../types/trip";
import { categoryLabel, typeLabel } from "../../utils/constants";
import { markerColor, resolveMarkerKind } from "../../utils/mapMarkers";
import { getPlaceImages } from "../../utils/place";
import { formatRatings } from "../../utils/place";
import { GoogleMapsLink } from "../shared/GoogleMapsLink";

interface Props {
  place: PlaceLike;
  discovered?: boolean;
}

export function MapPopupContent({ place, discovered }: Props) {
  const kind = resolveMarkerKind(place);
  const color = markerColor(kind);
  const img = getPlaceImages(place)[0];
  const ratings = formatRatings(place.ratings);
  const label = discovered
    ? `${categoryLabel(place.category ?? "inne")} · propozycja`
    : typeLabel(place.type ?? "zwiedzanie");

  return (
    <div style={{ minWidth: 200, maxWidth: 260 }}>
      {img ? (
        <img
          src={img}
          alt=""
          referrerPolicy="no-referrer"
          style={{ width: "100%", height: 120, objectFit: "cover", display: "block" }}
        />
      ) : null}
      <div style={{ padding: "10px 12px" }}>
        <div
          style={{
            fontSize: 10,
            fontWeight: 700,
            color,
            textTransform: "uppercase",
          }}
        >
          {label}
        </div>
        <div style={{ fontWeight: 600, margin: "4px 0", fontSize: 15 }}>{place.name}</div>
        <div style={{ fontSize: 12, color: "#666" }}>{place.address}</div>
        {ratings ? (
          <div style={{ margin: "6px 0", fontSize: 11, color: "#374151" }}>{ratings}</div>
        ) : null}
        <div style={{ fontSize: 13, marginTop: 4, color: "#444" }}>{place.description}</div>
        {place.price ? (
          <div style={{ fontSize: 12, color: "#888", marginTop: 6 }}>{place.price}</div>
        ) : null}
        <div style={{ marginTop: 8 }}>
          <GoogleMapsLink place={place} variant="inline" />
        </div>
      </div>
    </div>
  );
}
