import { useTrip } from "../../context/TripContext";

export function MapFilters() {
  const { mapScope, setMapScope, showHearts, setShowHearts } = useTrip();

  const btn =
    "whitespace-nowrap px-2.5 md:px-3 py-1 md:py-1.5 text-[11px] md:text-xs font-semibold rounded-full bg-white/95 text-gray-600 shadow-md border-2 border-transparent";
  const active = "border-ocean text-ocean";
  const discoverOn = "border-coral text-coral";

  return (
    <div className="absolute bottom-2 md:bottom-3 left-1/2 -translate-x-1/2 z-[1000] flex gap-1.5 md:gap-2 flex-nowrap justify-center px-2 w-max max-w-full">
      <button
        type="button"
        className={`${btn} ${mapScope === "day" ? active : ""}`}
        onClick={() => setMapScope("day")}
      >
        Ten dzień
      </button>
      <button
        type="button"
        className={`${btn} ${mapScope === "all" ? active : ""}`}
        onClick={() => setMapScope("all")}
      >
        Cały plan
      </button>
      <button
        type="button"
        className={`${btn} ${showHearts ? `${discoverOn} ${active}` : ""}`}
        onClick={() => setShowHearts(!showHearts)}
      >
        {showHearts ? "✓ " : ""}Odkryj<span className="hidden md:inline">{mapScope === "day" ? " w okolicy" : ""}</span>
      </button>
    </div>
  );
}
