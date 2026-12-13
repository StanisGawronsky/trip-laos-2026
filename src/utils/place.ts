import type { PlaceLike, Ratings } from "../types/trip";

/** Unikalne URL-e zdjęć (imageUrl + images bez duplikatów). */
export function getUniquePlaceImages(place: PlaceLike): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  const add = (url?: string | null) => {
    if (!url || seen.has(url)) return;
    seen.add(url);
    out.push(url);
  };
  add(place.imageUrl);
  place.images?.forEach(add);
  return out;
}

export function getPlaceImages(place: PlaceLike): string[] {
  return getUniquePlaceImages(place);
}

export function formatRatings(r?: Ratings | null): string {
  if (!r) return "";
  const parts: string[] = [];
  if (r.google) parts.push(`Google ${r.google}`);
  if (r.tripadvisor) parts.push(`TA ${r.tripadvisor}`);
  if (r.booking) parts.push(`Booking ${r.booking}`);
  return parts.join(" · ");
}
