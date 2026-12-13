import { buildGoogleMapsUrl, type MapsPlaceInput } from "../../utils/googleMaps";

interface Props {
  place: MapsPlaceInput;
  variant?: "button" | "inline";
  className?: string;
}

export function GoogleMapsLink({ place, variant = "button", className = "" }: Props) {
  const href = buildGoogleMapsUrl(place);

  if (variant === "inline") {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={`text-sm font-semibold text-ocean hover:underline ${className}`}
      >
        Otwórz w Google Maps →
      </a>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 w-full mt-3 px-4 py-2.5 rounded-lg bg-ocean text-white text-sm font-semibold hover:bg-ocean-light transition-colors ${className}`}
    >
      <span aria-hidden>📍</span>
      Nawiguj w Google Maps
    </a>
  );
}
