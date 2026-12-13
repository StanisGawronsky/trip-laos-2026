import type { DayPlan, PlaceLike, TripData } from "../types/trip";

const WEEKDAYS = ["nd", "pn", "wt", "śr", "cz", "pt", "sb"];

function parseDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function dayChipDate(day: DayPlan): { date: string; weekday: string } | null {
  if (!day.date) return null;
  const d = parseDate(day.date);
  return {
    date: `${d.getDate()}.${String(d.getMonth() + 1).padStart(2, "0")}`,
    weekday: WEEKDAYS[d.getDay()],
  };
}

/** Indeks dzisiejszego dnia, jeśli wyjazd trwa. */
export function todayIndex(trip: TripData): number | null {
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const i = trip.days.findIndex((d) => d.date === today);
  return i >= 0 ? i : null;
}

export function stayPlaceId(dayIndex: number) {
  return `stay-${dayIndex}`;
}

export function stayAsPlace(day: DayPlan, dayIndex: number): PlaceLike | null {
  const s = day.stay;
  if (!s || s.lat == null || s.lng == null) return null;
  return {
    id: stayPlaceId(dayIndex),
    name: s.name,
    address: s.address ?? "",
    description: s.note ?? "",
    lat: s.lat,
    lng: s.lng,
    category: "nocleg",
  };
}

export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Kolejne noclegi z współrzędnymi, bez powtórzeń pod rząd — trasa wyjazdu. */
export function routePoints(trip: TripData): [number, number][] {
  const pts: [number, number][] = [];
  for (const d of trip.days) {
    const s = d.stay;
    if (!s || s.lat == null || s.lng == null) continue;
    const last = pts[pts.length - 1];
    if (!last || last[0] !== s.lat || last[1] !== s.lng) pts.push([s.lat, s.lng]);
  }
  return pts;
}

export function attractionsLabel(n: number) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  const word = n === 1 ? "atrakcja" : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14) ? "atrakcje" : "atrakcji";
  return `${n} ${word}`;
}
