export const PIN_COLORS: Record<string, string> = {
  zwiedzanie: "#2563eb",
  restauracje: "#ea580c",
  kawiarnie: "#f59e0b",
  kawa: "#f59e0b",
  aktywnosc: "#2563eb",
  obiad: "#ea580c",
  kolacja: "#db2777",
};

export const HEART_SVG =
  '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';

export const CATEGORY_LABELS: Record<string, string> = {
  plaza: "Plaża",
  kultura: "Kultura",
  sport: "Sport",
  kawiarnie: "Kawiarnie",
  restauracje: "Restauracje",
  natura: "Natura",
  zakupy: "Zakupy",
  inne: "Inne",
};

export const TIME_PILL: Record<string, string> = {
  Rano: "bg-sunshine text-gray-900",
  Przedpoludnie: "bg-sunshine/80 text-gray-900",
  Popoludnie: "bg-ocean-light text-white",
  Wieczor: "bg-coral text-white",
};

export function categoryLabel(cat: string) {
  return CATEGORY_LABELS[cat] || cat || "Inne";
}

export function typeLabel(t: string) {
  const map: Record<string, string> = {
    zwiedzanie: "Zwiedzanie",
    restauracje: "Restauracja",
    kawiarnie: "Kawiarnia",
    kawa: "Kawiarnia",
    aktywnosc: "Zwiedzanie",
    obiad: "Restauracja",
    kolacja: "Kolacja",
  };
  return map[t] || t;
}

export function typeGlyph(t: string) {
  const map: Record<string, string> = {
    zwiedzanie: "🏛",
    restauracje: "🍽",
    kawiarnie: "☕",
    aktywnosc: "🏛",
    kawa: "☕",
  };
  return map[t] ?? "📍";
}
