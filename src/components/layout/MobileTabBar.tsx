import { NavLink, useLocation } from "react-router-dom";
import { useTrip } from "../../context/TripContext";

export function MobileTabBar() {
  const { trip, lastDayIndex } = useTrip();
  const { pathname } = useLocation();
  const n = trip.discovered?.length ?? 0;

  const tabs = [
    { to: `/plan/${lastDayIndex}`, icon: "📋", label: "Plan", active: pathname.startsWith("/plan") },
    { to: "/map", icon: "🗺", label: "Mapa", active: pathname === "/map" },
    { to: "/discover", icon: "✨", label: n ? `Odkryj (${n})` : "Odkryj", active: pathname.startsWith("/discover") },
  ];

  return (
    <nav
      className="md:hidden shrink-0 grid grid-cols-3 bg-white border-t border-gray-200 shadow-[0_-2px_8px_rgba(0,0,0,0.06)] z-50"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      {tabs.map((t) => (
        <NavLink
          key={t.label}
          to={t.to}
          className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold ${
            t.active ? "text-ocean" : "text-gray-400"
          }`}
        >
          <span className={`text-xl leading-none ${t.active ? "" : "grayscale opacity-60"}`} aria-hidden>
            {t.icon}
          </span>
          {t.label}
          <span className={`h-0.5 w-8 rounded-full ${t.active ? "bg-ocean" : "bg-transparent"}`} />
        </NavLink>
      ))}
    </nav>
  );
}
