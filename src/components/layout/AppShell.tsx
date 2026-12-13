import { useEffect, useRef } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { TripHeader } from "./TripHeader";
import { DesktopSidebarTabs } from "./DesktopSidebarTabs";
import { MobileTabBar } from "./MobileTabBar";
import { DayNav } from "../plan/DayNav";
import { TripMap } from "../map/TripMap";

export function AppShell() {
  const location = useLocation();
  const path = location.pathname;
  const isDiscover = path.includes("/discover");
  const isMapRoute = path === "/map";
  const isPlan = !isDiscover && !isMapRoute;
  const scrollRef = useRef<HTMLDivElement>(null);
  const asideRef = useRef<HTMLElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
    asideRef.current?.scrollTo({ top: 0 });
  }, [path]);

  return (
    <div className="flex flex-col h-screen-safe max-h-screen-safe bg-sand text-gray-800 font-sans overflow-hidden">
      <TripHeader />

      {!isDiscover ? (
        <div className="shrink-0 md:hidden bg-white border-b border-gray-200 px-2 py-2 shadow-sm z-10">
          <DayNav />
        </div>
      ) : null}

      <div ref={scrollRef} className="flex flex-1 min-h-0 flex-col overflow-y-auto md:overflow-hidden md:flex-row">
        <aside
          ref={asideRef}
          className={`p-4 md:p-4 md:w-[40%] md:flex-none md:min-h-0 md:overflow-y-auto md:border-r md:border-gray-200 ${
            isMapRoute ? "hidden md:block" : "block"
          }`}
        >
          {isPlan ? (
            <>
              <DesktopSidebarTabs />
              <div className="hidden md:block mb-4">
                <DayNav />
              </div>
            </>
          ) : isDiscover ? (
            <DesktopSidebarTabs />
          ) : null}
          <Outlet />
        </aside>

        <div
          className={`relative flex flex-col order-first md:order-last md:w-[60%] md:flex-none md:h-auto md:min-h-0 ${
            isMapRoute ? "flex-1 min-h-0" : isDiscover ? "hidden md:flex" : "h-[36vh] shrink-0 md:shrink"
          }`}
        >
          <TripMap />
          {isPlan ? (
            <Link
              to="/map"
              className="md:hidden absolute top-2 right-2 z-[1000] rounded-full bg-white/95 shadow-md px-3 py-1.5 text-xs font-semibold text-ocean"
            >
              ⤢ Pełna mapa
            </Link>
          ) : null}
        </div>
      </div>

      <MobileTabBar />
    </div>
  );
}
