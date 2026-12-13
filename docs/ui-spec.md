# UI spec — Trip Map App (React + Vite)

Źródło prawdy wyglądu aplikacji mapowej (Faza 5 trip-planner).  
Agent: **najpierw** aktualizuj ten plik, **potem** komponenty. Bez wyjątków bez uzasadnienia.

## Stack (zablokowany)

| Warstwa | Pakiet |
|---------|--------|
| Build | Vite 6, `@vitejs/plugin-react` |
| UI | React 18, TypeScript |
| Routing | `react-router-dom` — **HashRouter** |
| Style | Tailwind CSS 3 (PostCSS), **bez Tailwind CDN** |
| Mapa | `leaflet`, `react-leaflet` |
| Dane | `public/data/trip.json` — `fetch` w `TripContext` (runtime), **bez `fetch()` w komponentach widoków** |

## Design tokens (Tailwind)

Zdefiniowane w `tailwind.config.js` — **jedyne** kolory w UI:

| Token | Hex | Użycie |
|-------|-----|--------|
| `sand` | `#fef3e2` | Tło aplikacji |
| `sand-dark` | `#fde9cc` | Hover kart, placeholdery |
| `ocean` | `#2563a8` | Nagłówki, aktywne taby, piny planu |
| `ocean-light` | `#3b82d6` | Pills „Popołudnie” |
| `coral` | `#e8735a` | Wieczór, serduszka, Odkryj active |
| `sunshine` | `#f59e0b` | Pills „Rano” |

Inne: `gray-*` z palety Tailwind default (tekst, obramowania).

- Wysokość shell: `100dvh` (`height: screen-safe` jeśli zdefiniowane)
- Zaokrąglenia kart: `rounded-xl` (12px), obrazki hero: `rounded-lg`
- Cienie kart: `shadow-sm`; panel detail: `shadow-md`
- **Zakaz:** gradientów dekoracyjnych, `box-shadow` kolorowych poza standardem kart

## Layout matrix

| Element | Mobile (`< md`) | Desktop (`>= md`) |
|---------|-----------------|-------------------|
| Shell | Kolumna, `100dvh` | Wiersz: sidebar 40% + mapa 60% |
| Header | Tytuł + taby Plan \| Mapa \| Odkryj | Tytuł + meta (bez tabów w headerze) |
| Nawigacja dni | Pod headerem, widoczna w Plan i Mapa | W sidebarze (Plan / Odkryj) |
| Plan | Tab „Plan”, scroll | **Tylko** lista accordion w sidebarze: klik karty → `PlaceGallery` + opis + Maps wewnątrz karty |
| Mapa | Tab „Mapa”, pełna wysokość pod headerem | Zawsze widoczna po prawej |
| Odkryj | Tab „Odkryj”, lista; **bez** day nav | Sidebar panel Odkryj |
| Filtry mapy | Pasek na dole mapy (absolute) | Ten sam |

## Routing (HashRouter)

| URL | Widok |
|-----|--------|
| `#/` | Redirect → `#/plan/0` |
| `#/plan/:dayIndex` | Plan dnia |
| `#/map` | Mapa (mobile); desktop: mapa bez zmiany layoutu |
| `#/discover` | Odkryj |

Query: `?place=<id>` — która karta jest rozwinięta (plan i odkryj). **Nie** osobny panel nad listą.

## Komponenty

| Komponent | Plik | Odpowiedzialność |
|-----------|------|------------------|
| `AppShell` | `layout/AppShell.tsx` | Header, main split, `Outlet` |
| `TripHeader` | `layout/TripHeader.tsx` | meta z `trip.meta` |
| `MobileTabBar` | `layout/MobileTabBar.tsx` | Linki Plan / Mapa / Odkryj |
| `DayNav` | `plan/DayNav.tsx` | Prev/next, numery dni |
| `ReturnTransportBanner` | `plan/ReturnTransportBanner.tsx` | `day.returnTransport` |
| `PlanView` | `plan/PlanView.tsx` | `daySummary`, lista accordion; czyści `?place=` spoza dnia |
| `ActivityCard` | `plan/ActivityCard.tsx` | Zwinięta: miniatura; rozwinięta: `PlaceGallery` + Maps |
| `PlaceGallery` | `shared/PlaceGallery.tsx` | Jedno zdjęcie główne; miniatury **bez** duplikatu bieżącego |
| `DaySummaryPanel` | `plan/DaySummaryPanel.tsx` | Opis szczegółowy dnia (`daySummary`) |
| `GoogleMapsLink` | `shared/GoogleMapsLink.tsx` | Deep link `googleMapsUrl` / współrzędne |
| `DiscoverView` | `discover/DiscoverView.tsx` | Grupowanie po `category`, ten sam accordion |
| `DiscoverCard` | `discover/DiscoverCard.tsx` | Karta discovered (accordion) |
| `MapView` | `map/MapView.tsx` | `MapContainer`, markery |
| `MapFilters` | `map/MapFilters.tsx` | Ten dzień / Cały plan / Serduszka |
| `RatingBadges` | `shared/RatingBadges.tsx` | Google / TA / Booking |
| `TimePill` | `shared/TimePill.tsx` | Rano / Popołudnie / Wieczor |
| `CategoryPill` | `shared/CategoryPill.tsx` | Etykieta kategorii Odkryj |

## Mapa — markery

- Plan: `CircleMarker`, kolor `#2563eb` (`aktywnosc`)
- Discovered: `DivIcon` serce SVG, obramowanie `coral`
- Filtry: `mapScope` = `day` | `all`; `showHearts` boolean
- `fitBounds` przy zmianie dnia / scope

## Typografia

- Font: system-ui stack (`font-sans` Tailwind)
- Tytuł wyjazdu: `text-lg md:text-xl font-bold text-ocean`
- Meta: `text-xs md:text-sm text-gray-500`
- Nazwa miejsca: `font-semibold text-gray-900`

## Zachowanie aktywnej karty (accordion)

- Jedna rozwinięta karta na widok (`?place=<id>` w URL).
- Plan: `border-ocean`, tło `sand-dark`; zwinięta karta: miniatura 56×56 (jeśli jest zdjęcie).
- Odkryj: `border-coral`, tło `sand-dark`.
- Zmiana dnia (`DayNav`): `setActivePlaceId(null)` + nawigacja bez starego `?place=`.
- **Zakaz w UI:** `heroImage` dnia, osobny panel szczegółów nad listą, duplikat tego samego URL w galerii i w pasku miniatur.

## Zakazy

1. Nowe kolory poza tabelą tokenów  
2. `fetch()` w komponentach widoków — dane tylko przez `TripContext`  
3. Osobny „hero” / panel szczegółów nad listą planu (tylko accordion w kartach)  
4. Zmiana proporcji 40/60 bez aktualizacji tego pliku  
5. Usunięcie HashRouter na rzecz BrowserRouter bez zgody użytkownika  
6. Modyfikacja `vite.config.ts` `base` bez aktualizacji instrukcji deploy  

## Pliki konfiguracyjne (nie zmieniać bez powodu)

- `vite.config.ts`: `base: './'`
- `package.json`: wersje major jak w szablonie
- `public/data/trip.json`: jedyny plik danych podmieniany per wyjazd
