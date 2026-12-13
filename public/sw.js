const VERSION = "__BUILD__";
const SHELL = `shell-${VERSION}`;
const DATA = `data-${VERSION}`;
const IMG = "img-v1";
const TILES = "tiles-v1";
const KEEP = [SHELL, DATA, IMG, TILES];
const MAX_TILES = 3000;

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const shell = await caches.open(SHELL);
      const html = await (await fetch("./", { cache: "no-cache" })).text();
      const assets = [...new Set(html.match(/\.?\/?assets\/[^"')\s]+/g) || [])].map((a) => "./" + a.replace(/^\.?\//, ""));
      await shell.addAll(["./", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", ...assets]);

      const data = await caches.open(DATA);
      const plansRes = await fetch("./data/plans.json", { cache: "no-cache" });
      const { plans } = await plansRes.clone().json();
      await data.put("./data/plans.json", plansRes);
      await data.addAll(["./data/checklist.json", ...plans.filter((p) => !p.hidden).map((p) => `./data/${p.file}`)]);
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) if (!KEEP.includes(key)) await caches.delete(key);
      await self.clients.claim();
    })()
  );
});

async function networkFirst(request, cacheName, fallbackUrl) {
  const cache = await caches.open(cacheName);
  try {
    const res = await fetch(request);
    if (res.ok) cache.put(request, res.clone());
    return res;
  } catch {
    return (await cache.match(request, { ignoreSearch: true, ignoreVary: true })) || (fallbackUrl && (await cache.match(fallbackUrl, { ignoreVary: true }))) || Response.error();
  }
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request, { ignoreSearch: true, ignoreVary: true });
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok) cache.put(request, res.clone());
  return res;
}

async function trim(cache, max) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

/** Zdjęcia i kafelki pobieramy z CORS, żeby nie zapisywać nieprzezroczystych odpowiedzi (zajmują dużo miejsca). */
async function crossOriginCacheFirst(request, cacheName, opts) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request.url, { ignoreVary: true });
  if (hit) return hit;
  try {
    const res = await fetch(new Request(request.url, { mode: "cors", credentials: "omit", ...opts }));
    if (res.ok) {
      await cache.put(request.url, res.clone());
      if (cacheName === TILES && Math.random() < 0.05) trim(cache, MAX_TILES);
    }
    return res;
  } catch {
    try {
      return await fetch(request);
    } catch {
      return Response.error();
    }
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);

  if (url.origin === self.location.origin) {
    if (url.pathname.includes("/data/")) event.respondWith(networkFirst(request, DATA));
    else if (request.mode === "navigate") event.respondWith(networkFirst(request, SHELL, "./"));
    else if (url.pathname.includes("/assets/")) event.respondWith(cacheFirst(request, SHELL));
    else event.respondWith(networkFirst(request, SHELL));
    return;
  }

  if (url.hostname.endsWith("tile.openstreetmap.org")) {
    event.respondWith(crossOriginCacheFirst(request, TILES, {}));
  } else if (url.hostname.endsWith("wikimedia.org")) {
    event.respondWith(crossOriginCacheFirst(request, IMG, { referrerPolicy: "no-referrer" }));
  }
});
