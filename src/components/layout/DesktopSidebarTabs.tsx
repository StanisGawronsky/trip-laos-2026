import { NavLink, useLocation } from "react-router-dom";
import { useTrip } from "../../context/TripContext";

export function DesktopSidebarTabs() {
  const { trip, lastDayIndex } = useTrip();
  const location = useLocation();
  const n = trip.discovered?.length ?? 0;
  const discoverLabel = n ? `Odkryj (${n})` : "Odkryj";
  const isDiscover = location.pathname.includes("/discover");

  const base =
    "flex-1 px-3 py-2 text-sm font-semibold rounded-lg transition-colors";
  const active = "bg-ocean text-white";
  const inactive = "bg-white text-gray-600 shadow-sm";

  return (
    <div className="hidden md:flex gap-2 mb-3">
      <NavLink
        to={`/plan/${lastDayIndex}`}
        className={`${base} ${!isDiscover ? active : inactive}`}
      >
        Plan dnia
      </NavLink>
      <NavLink
        to="/discover"
        className={`${base} ${isDiscover ? active : inactive}`}
      >
        {discoverLabel}
      </NavLink>
    </div>
  );
}
