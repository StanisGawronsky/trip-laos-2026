export interface MapsPlaceInput {
  name: string;
  address: string;
  lat?: number | null;
  lng?: number | null;
  googleMapsUrl?: string | null;
  googlePlaceId?: string | null;
}

/** Deep link do Google Maps (aplikacja mobilna / przeglądarka). */
export function buildGoogleMapsUrl(place: MapsPlaceInput): string {
  if (place.googleMapsUrl) return place.googleMapsUrl;

  const query =
    place.lat != null && place.lng != null
      ? `${place.lat},${place.lng}`
      : `${place.name}, ${place.address}`;

  const params = new URLSearchParams({ api: "1", query });
  if (place.googlePlaceId) {
    params.set("query_place_id", place.googlePlaceId);
  }
  return `https://www.google.com/maps/search/?${params.toString()}`;
}
