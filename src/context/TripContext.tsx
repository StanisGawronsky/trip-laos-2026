import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useSearchParams } from "react-router-dom";
import type { MapScope, PlaceLike, PlanOption, TripData } from "../types/trip";

interface TripContextValue {
  trip: TripData;
  loading: boolean;
  mapScope: MapScope;
  setMapScope: (s: MapScope) => void;
  showHearts: boolean;
  setShowHearts: (v: boolean) => void;
  activePlaceId: string | null;
  setActivePlaceId: (id: string | null) => void;
  findPlace: (id: string) => { kind: "plan" | "discover"; place: PlaceLike } | null;
  getAllPlanBlocks: () => PlaceLike[];
  lastDayIndex: number;
  setLastDayIndex: (i: number) => void;
  plans: PlanOption[];
  planId: string;
  switchPlan: (id: string) => void;
}

const TripContext = createContext<TripContextValue | null>(null);

const DATA_URL = `${import.meta.env.BASE_URL}data/`;
const PLAN_KEY = "trip-plan";

function readStoredPlan() {
  try {
    return localStorage.getItem(PLAN_KEY);
  } catch {
    return null;
  }
}

export function TripProvider({ children }: { children: ReactNode }) {
  const [trip, setTrip] = useState<TripData | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const [mapScope, setMapScope] = useState<MapScope>("day");
  const [showHearts, setShowHearts] = useState(false);
  const [lastDayIndex, setLastDayIndex] = useState(0);
  const [plans, setPlans] = useState<PlanOption[]>([]);
  const [planId, setPlanId] = useState<string>(() => readStoredPlan() ?? "");

  useEffect(() => {
    fetch(`${DATA_URL}plans.json`)
      .then((r) => r.json() as Promise<{ plans: PlanOption[] }>)
      .then(({ plans: all }) => {
        const plans = all.filter((p) => !p.hidden);
        setPlans(plans);
        setPlanId((cur) => (plans.some((p) => p.id === cur) ? cur : plans[0]?.id ?? ""));
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    const plan = plans.find((p) => p.id === planId);
    if (!plan) return;
    let cancelled = false;
    fetch(`${DATA_URL}${plan.file}`)
      .then((r) => {
        if (!r.ok) throw new Error(`${plan.file} ${r.status}`);
        return r.json() as Promise<TripData>;
      })
      .then((data) => {
        if (!cancelled) {
          setTrip(data);
          setLoading(false);
          document.title = data.meta.destination;
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [plans, planId]);

  const switchPlan = useCallback((id: string) => {
    setPlanId(id);
    try {
      localStorage.setItem(PLAN_KEY, id);
    } catch {
      /* tryb prywatny */
    }
  }, []);

  const activePlaceId = searchParams.get("place");

  const setActivePlaceId = useCallback(
    (id: string | null) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (id) next.set("place", id);
          else next.delete("place");
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const findPlace = useCallback(
    (id: string) => {
      if (!trip) return null;
      for (const day of trip.days) {
        const b = day.blocks.find((x) => x.id === id);
        if (b) return { kind: "plan" as const, place: b };
      }
      const d = trip.discovered.find((x) => x.id === id);
      if (d) return { kind: "discover" as const, place: d };
      return null;
    },
    [trip]
  );

  const getAllPlanBlocks = useCallback(() => {
    return trip?.days.flatMap((day) => day.blocks) ?? [];
  }, [trip]);

  const value = useMemo(
    () =>
      trip
        ? {
            trip,
            loading,
            mapScope,
            setMapScope,
            showHearts,
            setShowHearts,
            activePlaceId,
            setActivePlaceId,
            findPlace,
            getAllPlanBlocks,
            lastDayIndex,
            setLastDayIndex,
            plans,
            planId,
            switchPlan,
          }
        : null,
    [
      trip,
      loading,
      mapScope,
      showHearts,
      activePlaceId,
      setActivePlaceId,
      findPlace,
      getAllPlanBlocks,
      lastDayIndex,
      plans,
      planId,
      switchPlan,
    ]
  );

  if (loading || !value) {
    return (
      <div className="flex flex-1 items-center justify-center bg-sand text-ocean font-semibold min-h-[50vh]">
        Ładowanie planu…
      </div>
    );
  }

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
}

export function useTrip() {
  const ctx = useContext(TripContext);
  if (!ctx) throw new Error("useTrip must be used within TripProvider");
  return ctx;
}
