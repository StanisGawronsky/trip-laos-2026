import L from "leaflet";
import type { PlaceLike } from "../types/trip";
import { PIN_COLORS } from "./constants";

export type MarkerKind = "zwiedzanie" | "restauracje" | "kawiarnie";

/** Ikona mapy / etykieta — plan (`type`) lub Odkryj (`category`). */
export function resolveMarkerKind(place: PlaceLike): MarkerKind {
  const key = place.type ?? place.category ?? "";
  if (key === "restauracje") return "restauracje";
  if (key === "kawiarnie") return "kawiarnie";
  return "zwiedzanie";
}

export function markerColor(kind: MarkerKind): string {
  return PIN_COLORS[kind] ?? PIN_COLORS.zwiedzanie;
}

const MARKER_GLYPH: Record<MarkerKind, string> = {
  zwiedzanie: "🏛",
  restauracje: "🍽",
  kawiarnie: "☕",
};

export function getMarkerIconHtml(kind: MarkerKind, active = false): string {
  const color = markerColor(kind);
  const glyph = MARKER_GLYPH[kind];
  const ring = active ? "box-shadow:0 0 0 3px rgba(37,99,168,0.45);" : "";
  return `<div class="map-marker" style="border-color:${color};color:${color};${ring}"><span aria-hidden="true">${glyph}</span></div>`;
}

export function createTripMarkerIcon(kind: MarkerKind, active = false) {
  return L.divIcon({
    className: "",
    html: getMarkerIconHtml(kind, active),
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
}

const ACTIVE_RING = "box-shadow:0 0 0 4px rgba(37,99,168,0.45);";

export function createNumberedIcon(n: number, kind: MarkerKind, active = false) {
  const color = markerColor(kind);
  return L.divIcon({
    className: "",
    html: `<div class="map-marker map-marker--num" style="background:${color};border-color:#fff;${active ? ACTIVE_RING : ""}">${n}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
}

export function createDiscoverIcon(kind: MarkerKind, active = false) {
  return L.divIcon({
    className: "",
    html: `<div class="map-marker map-marker--discover" style="border-color:#e8735a;${active ? ACTIVE_RING : ""}"><span aria-hidden="true">${MARKER_GLYPH[kind]}</span></div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
  });
}

export function createStayIcon(active = false) {
  return L.divIcon({
    className: "",
    html: `<div class="map-marker map-marker--stay" style="${active ? ACTIVE_RING : ""}"><span aria-hidden="true">🛏</span></div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
}

export function createFoodIcon(active = false) {
  return L.divIcon({
    className: "",
    html: `<div class="map-marker map-marker--food" style="${active ? ACTIVE_RING : ""}"><span aria-hidden="true">🍽</span></div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
  });
}
