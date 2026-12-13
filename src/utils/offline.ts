import { useEffect, useState } from "react";
import type { PlanOption, TripData } from "../types/trip";

export function registerServiceWorker() {
  if (!("serviceWorker" in navigator) || !import.meta.env.PROD) return;
  window.addEventListener("load", () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => undefined);
  });
}

export function useOnline() {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);
  return online;
}

export function useServiceWorkerReady() {
  const [ready, setReady] = useState(() => !!navigator.serviceWorker?.controller);
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.ready.then(() => setReady(true)).catch(() => undefined);
  }, []);
  return ready;
}

/** Wszystkie zdjęcia z obu wariantów. */
export async function collectImageUrls(plans: PlanOption[]): Promise<string[]> {
  const urls = new Set<string>();
  for (const p of plans) {
    const trip = (await (await fetch(`${import.meta.env.BASE_URL}data/${p.file}`)).json()) as TripData;
    const places = [...trip.days.flatMap((d) => d.blocks), ...trip.discovered];
    trip.days.forEach((d) => d.stay?.images?.forEach((im) => urls.add(im.url)));
    places.forEach((pl) => {
      if (pl.imageUrl) urls.add(pl.imageUrl);
      pl.images?.forEach((u) => urls.add(u));
    });
  }
  return [...urls];
}

export async function countCachedImages(urls: string[]): Promise<number> {
  if (!("caches" in window)) return 0;
  const cache = await caches.open("img-v1");
  const keys = new Set((await cache.keys()).map((r) => r.url));
  return urls.filter((u) => keys.has(u)).length;
}

export async function downloadImages(urls: string[], onProgress: (done: number) => void) {
  let done = 0;
  let next = 0;
  const worker = async () => {
    while (next < urls.length) {
      const url = urls[next++];
      try {
        await fetch(url, { mode: "cors", credentials: "omit", referrerPolicy: "no-referrer" });
      } catch {
        /* pominięte zdjęcie */
      }
      onProgress(++done);
    }
  };
  await Promise.all(Array.from({ length: 4 }, worker));
}
