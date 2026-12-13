import { Navigate, Route, Routes } from "react-router-dom";
import { TripProvider, useTrip } from "./context/TripContext";
import { todayIndex } from "./utils/days";
import { AppShell } from "./components/layout/AppShell";
import { PlanPage } from "./pages/PlanPage";
import { MapPage } from "./pages/MapPage";
import { DiscoverPage } from "./pages/DiscoverPage";

export default function App() {
  return (
    <TripProvider>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<HomeRedirect />} />
          <Route path="plan/:dayIndex" element={<PlanPage />} />
          <Route path="map" element={<MapPage />} />
          <Route path="discover" element={<DiscoverPage />} />
        </Route>
      </Routes>
    </TripProvider>
  );
}

function HomeRedirect() {
  const { trip } = useTrip();
  return <Navigate to={`/plan/${todayIndex(trip) ?? 0}`} replace />;
}
