export type TimeBlock = "Rano" | "Przedpoludnie" | "Popoludnie" | "Wieczor";

/** Plan dnia: zwiedzanie (domyślne), restauracje, kawiarnie. `aktywnosc` = legacy → zwiedzanie w UI. */
export type BlockType = "zwiedzanie" | "restauracje" | "kawiarnie" | "aktywnosc";

export type DiscoverCategory =
  | "plaza"
  | "kultura"
  | "sport"
  | "kawiarnie"
  | "restauracje"
  | "natura"
  | "zakupy"
  | "inne";

export interface Ratings {
  google?: string | null;
  tripadvisor?: string | null;
  booking?: string | null;
}

export interface TripMeta {
  destination: string;
  dates: string;
  companions: string;
  accommodation: string;
  preferredTransport: string;
  center: { lat: number; lng: number };
  zoom: number;
}

export interface ReturnTransport {
  summary: string;
  details?: string;
}

export interface PlaceBlock {
  id: string;
  type: BlockType;
  time: TimeBlock;
  name: string;
  address: string;
  description: string;
  hours?: string;
  price?: string;
  imageUrl?: string;
  images?: string[];
  ratings?: Ratings;
  lat?: number | null;
  lng?: number | null;
  googleMapsUrl?: string | null;
  googlePlaceId?: string | null;
}

export interface StayImage {
  url: string;
  caption: string;
  /** Autor i licencja (Wikimedia Commons). */
  credit: string;
  page: string;
}

export interface Stay {
  name: string;
  address?: string;
  note?: string;
  lat?: number | null;
  lng?: number | null;
  confirmed?: boolean;
  description?: string;
  facts?: string[];
  walks?: string[];
  images?: StayImage[];
  /** Link do zdjęć samego hotelu (Google Maps), których nie kopiujemy na stronę. */
  photosUrl?: string;
  source?: string;
}

export interface Leg {
  mode: "plane" | "train" | "car" | "boat";
  from: string;
  to: string;
  dep?: string;
  arr?: string;
  code?: string;
  info?: string;
  note?: string;
}

export interface FoodSpot {
  id: string;
  meal: string;
  name: string;
  address?: string;
  description: string;
  hours?: string;
  hoursApprox?: boolean;
  price?: string;
  lat?: number | null;
  lng?: number | null;
  googleMapsUrl?: string | null;
}

export interface DayPlan {
  label: string;
  /** ISO, np. 2026-12-20 */
  date?: string;
  /** Krótka nazwa miejsca do nawigacji dni */
  short?: string;
  stay?: Stay | null;
  legs?: Leg[];
  food?: FoodSpot[];
  foodNote?: string;
  daySummary?: string;
  /** Zwyczaje turystów / lokalne „co robić” — bez listy atrakcji z kart. */
  localTips?: string;
  heroImage?: string;
  returnTransport?: ReturnTransport | null;
  blocks: PlaceBlock[];
}

export interface DiscoveredPlace {
  id: string;
  city?: string;
  category: DiscoverCategory | string;
  name: string;
  address: string;
  description: string;
  hours?: string;
  price?: string;
  distance?: string;
  travelTime?: string;
  imageUrl?: string;
  images?: string[];
  ratings?: Ratings;
  lat?: number | null;
  lng?: number | null;
  googleMapsUrl?: string | null;
  googlePlaceId?: string | null;
}

export interface TripData {
  meta: TripMeta;
  days: DayPlan[];
  discovered: DiscoveredPlace[];
}

export type MapScope = "day" | "all";

export interface PlaceLike {
  id: string;
  name: string;
  address: string;
  description: string;
  hours?: string;
  price?: string;
  distance?: string;
  travelTime?: string;
  imageUrl?: string;
  images?: string[];
  ratings?: Ratings;
  lat?: number | null;
  lng?: number | null;
  category?: string;
  time?: TimeBlock;
  type?: BlockType;
  googleMapsUrl?: string | null;
  googlePlaceId?: string | null;
}

export interface PlanOption {
  id: string;
  name: string;
  route: string;
  travel: string;
  file: string;
  /** Ukryty wariant (soft delete): dane zostają, aplikacja go nie pokazuje. */
  hidden?: boolean;
}
