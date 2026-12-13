import { useEffect, useMemo } from "react";
import { useLocation, useParams } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import { useTrip } from "../../context/TripContext";
import {
  createDiscoverIcon,
  createFoodIcon,
  createNumberedIcon,
  createStayIcon,
  createTripMarkerIcon,
  resolveMarkerKind,
} from "../../utils/mapMarkers";
import type { PlaceLike } from "../../types/trip";
import { distanceKm, routePoints, stayAsPlace } from "../../utils/days";
import { MapFilters } from "./MapFilters";
import { MapPopupContent } from "./MapPopupContent";

const NEARBY_KM = 60;

function MapResize() {
  const map = useMap();
  const location = useLocation();

  useEffect(() => {
    const t = window.setTimeout(() => map.invalidateSize(), 100);
    return () => window.clearTimeout(t);
  }, [map, location.pathname]);

  useEffect(() => {
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(map.getContainer());
    return () => ro.disconnect();
  }, [map]);

  return null;
}

function FitBounds({ points, fallback }: { points: [number, number][]; fallback: { lat: number; lng: number; zoom: number } }) {
  const map = useMap();
  const key = points.map((p) => p.join(",")).join("|");

  useEffect(() => {
    map.closePopup();
    if (points.length > 1) {
      map.fitBounds(L.latLngBounds(points), { paddingTopLeft: [48, 48], paddingBottomRight: [120, 110], maxZoom: 14 });
    } else if (points.length === 1) {
      map.setView(points[0], 13);
    } else {
      map.setView([fallback.lat, fallback.lng], fallback.zoom);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, key]);

  return null;
}

function FlyToActive({ placeId, places }: { placeId: string | null; places: PlaceLike[] }) {
  const map = useMap();

  useEffect(() => {
    if (!placeId) return;
    const place = places.find((p) => p.id === placeId);
    if (place?.lat != null && place?.lng != null) {
      map.setView([place.lat, place.lng], 15, { animate: true });
    }
  }, [map, placeId, places]);

  return null;
}

const hasLL = <T extends { lat?: number | null; lng?: number | null }>(p: T): p is T & { lat: number; lng: number } =>
  p.lat != null && p.lng != null;

export function TripMap() {
  const { trip, mapScope, showHearts, setActivePlaceId, getAllPlanBlocks, activePlaceId, lastDayIndex } = useTrip();
  const { dayIndex: dayIndexStr } = useParams();
  const dayIndex = dayIndexStr != null ? Math.max(0, parseInt(dayIndexStr, 10) || 0) : lastDayIndex;
  const day = trip.days[dayIndex];
  const isAll = mapScope === "all";

  const planBlocks = useMemo(
    () => (isAll ? getAllPlanBlocks() : day?.blocks ?? []).filter(hasLL),
    [isAll, getAllPlanBlocks, day]
  );

  const stays = useMemo(() => {
    if (!isAll) {
      const s = day ? stayAsPlace(day, dayIndex) : null;
      return s ? [s] : [];
    }
    const seen = new Set<string>();
    const out: PlaceLike[] = [];
    trip.days.forEach((d, i) => {
      const s = stayAsPlace(d, i);
      const k = s ? `${s.lat},${s.lng}` : "";
      if (s && !seen.has(k)) {
        seen.add(k);
        out.push(s);
      }
    });
    return out;
  }, [isAll, day, dayIndex, trip.days]);

  const anchors = useMemo(() => [...planBlocks, ...stays].filter(hasLL), [planBlocks, stays]);

  const discovered = useMemo(() => {
    if (!showHearts) return [];
    const all = trip.discovered.filter(hasLL);
    if (isAll) return all;
    return all.filter((p) => anchors.some((a) => distanceKm(a, p) <= NEARBY_KM));
  }, [showHearts, trip.discovered, isAll, anchors]);

  const food = useMemo<PlaceLike[]>(
    () =>
      isAll
        ? []
        : (day?.food ?? [])
            .filter(hasLL)
            .map((f) => ({
              id: f.id,
              name: f.name,
              address: f.address ?? "",
              description: f.description,
              hours: f.hours,
              price: f.price,
              lat: f.lat,
              lng: f.lng,
              googleMapsUrl: f.googleMapsUrl,
              category: "restauracje",
            })),
    [isAll, day]
  );

  const travelDay = !isAll && planBlocks.length === 0;
  const route = useMemo(() => routePoints(trip), [trip]);
  const showRoute = isAll || travelDay;

  const points = useMemo<[number, number][]>(() => {
    if (travelDay) return route;
    return [...anchors, ...discovered].filter(hasLL).map((p) => [p.lat, p.lng]);
  }, [travelDay, route, anchors, discovered]);

  const allPlaces = useMemo(() => [...planBlocks, ...stays, ...discovered, ...food], [planBlocks, stays, discovered, food]);

  return (
    <section className="relative flex flex-1 min-h-0 flex-col">
      <MapContainer
        center={[trip.meta.center.lat, trip.meta.center.lng]}
        zoom={trip.meta.zoom}
        className="flex-1 w-full min-h-0 z-0"
        style={{ height: "100%", width: "100%" }}
      >
        <MapResize />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />
        <FitBounds points={points} fallback={{ ...trip.meta.center, zoom: trip.meta.zoom }} />
        <FlyToActive placeId={activePlaceId} places={allPlaces} />

        {showRoute && route.length > 1 ? (
          <Polyline positions={route} pathOptions={{ color: "#4f46e5", weight: 3, opacity: 0.6, dashArray: "6 8" }} />
        ) : null}

        {discovered.map((place) => (
          <Marker
            key={place.id}
            position={[place.lat!, place.lng!]}
            icon={createDiscoverIcon(resolveMarkerKind(place), activePlaceId === place.id)}
            eventHandlers={{ click: () => setActivePlaceId(place.id) }}
          >
            <Popup maxWidth={280}>
              <MapPopupContent place={place} discovered />
            </Popup>
          </Marker>
        ))}

        {food.map((f) => (
          <Marker
            key={f.id}
            position={[f.lat!, f.lng!]}
            icon={createFoodIcon(activePlaceId === f.id)}
            zIndexOffset={200}
            eventHandlers={{ click: () => setActivePlaceId(f.id) }}
          >
            <Popup maxWidth={260}>
              <div style={{ padding: "10px 12px", minWidth: 180 }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: "#ea580c", textTransform: "uppercase" }}>Jedzenie</div>
                <div style={{ fontWeight: 600, margin: "4px 0", fontSize: 15 }}>{f.name}</div>
                {f.hours ? <div style={{ fontSize: 12, color: "#444" }}>🕒 {f.hours}</div> : null}
                <div style={{ fontSize: 12, marginTop: 4, color: "#555" }}>{f.description}</div>
              </div>
            </Popup>
          </Marker>
        ))}

        {stays.map((s) => (
          <Marker
            key={s.id}
            position={[s.lat!, s.lng!]}
            icon={createStayIcon(activePlaceId === s.id)}
            zIndexOffset={500}
            eventHandlers={{ click: () => setActivePlaceId(s.id) }}
          >
            <Popup maxWidth={260}>
              <div style={{ padding: "10px 12px", minWidth: 180 }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: "#4f46e5", textTransform: "uppercase" }}>Nocleg</div>
                <div style={{ fontWeight: 600, margin: "4px 0", fontSize: 15 }}>{s.name}</div>
                {s.address ? <div style={{ fontSize: 12, color: "#666" }}>{s.address}</div> : null}
                {s.description ? <div style={{ fontSize: 12, marginTop: 4, color: "#444" }}>{s.description}</div> : null}
              </div>
            </Popup>
          </Marker>
        ))}

        {planBlocks.map((block, i) => {
          const kind = resolveMarkerKind(block);
          const active = activePlaceId === block.id;
          return (
            <Marker
              key={block.id}
              position={[block.lat!, block.lng!]}
              icon={isAll ? createTripMarkerIcon(kind, active) : createNumberedIcon(i + 1, kind, active)}
              zIndexOffset={1000}
              eventHandlers={{ click: () => setActivePlaceId(block.id) }}
            >
              <Popup maxWidth={280}>
                <MapPopupContent place={block} />
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {travelDay ? (
        <div className="absolute top-2 left-2 md:top-3 md:left-1/2 md:-translate-x-1/2 z-[1000] rounded-full bg-white/95 shadow-md px-3 py-1.5 text-[11px] md:text-xs font-semibold text-gray-600">
          ✈ Trasa wyjazdu
        </div>
      ) : null}

      <div className="hidden md:flex absolute top-3 right-3 z-[1000] flex-col gap-1 rounded-lg bg-white/95 shadow-md px-3 py-2 text-[11px] text-gray-600">
        <span className="flex items-center gap-2">
          <span className="w-4 h-4 rounded-full bg-[#2563eb] text-white text-[9px] font-bold flex items-center justify-center">1</span>
          Plan dnia
        </span>
        <span className="flex items-center gap-2">
          <span className="w-4 h-4 rounded-full bg-indigo-600 text-[9px] flex items-center justify-center">🛏</span>
          Nocleg
        </span>
        <span className="flex items-center gap-2">
          <span className="w-4 h-4 rounded-full bg-orange-500 text-[8px] flex items-center justify-center">🍽</span>
          Jedzenie
        </span>
        <span className="flex items-center gap-2">
          <span className="w-4 h-4 rounded-full border-2 border-coral bg-white" />
          Odkryj
        </span>
      </div>

      <MapFilters />
    </section>
  );
}
