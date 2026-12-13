# Data quality guards — Faza 5 (agent)

Przed `npm run build` i oddaniem aplikacji użytkownikowi — **obowiązkowa weryfikacja** danych w `public/data/trip.json`.

## 1. Zdjęcia (`imageUrl`, `images[]`)

| Reguła | Jak sprawdzić |
|--------|----------------|
| Każdy blok planu i wpis `discovered` ma ≥1 działający URL | `curl -sI -A "Mozilla/5.0" "<url>"` → HTTP 200 |
| Preferuj **Wikimedia Commons** (thumb 960px) dla atrakcji | Google `lh3.googleusercontent.com` tylko jako zapas |
| **Bez duplikatów** w `images[]` (ten sam URL 2×) | Skrypt lub ręcznie |
| `imageUrl` = `images[0]`; **drugie zdjęcie inne niż pierwsze** | Każda atrakcja własna para URL |
| **Nie używaj** tego samego URL jako miniatury wielu bloków | `fix-unique-images.py` / ręczna weryfikacja |

```bash
# Przykład: lista URL-i bez odpowiedzi 200
python3 -c "
import json, urllib.request
d=json.load(open('public/data/trip.json'))
urls=set()
for day in d['days']:
  for b in day['blocks']:
    if b.get('imageUrl'): urls.add(b['imageUrl'])
    for u in b.get('images') or []: urls.add(u)
for x in d['discovered']:
  if x.get('imageUrl'): urls.add(x['imageUrl'])
  for u in x.get('images') or []: urls.add(u)
bad=[]
for u in sorted(urls):
  try:
    r=urllib.request.urlopen(urllib.request.Request(u, method='HEAD', headers={'User-Agent':'TripMapBot/1.0'}), timeout=15)
    if r.status>=400: bad.append((r.status,u))
  except Exception as e:
    bad.append((str(e)[:40],u))
print('FAIL', len(bad))
for b in bad[:20]: print(b)
"
```

**STOP:** jeśli `FAIL` > 0 dla bloków planu — napraw URL-e przed buildem.

## 2. Google Maps (`googleMapsUrl`, `googlePlaceId`)

| Reguła | Jak |
|--------|-----|
| Każde miejsce ma `googleMapsUrl` LUB `lat`+`lng` | Aplikacja zbuduje link; lepiej wpisać URL |
| `query_place_id` tylko z subagenta wizualizacji (pewne ChIJ…) | Nie zgaduj place_id |
| Otwórz 2–3 losowe linki w przeglądarce | Wskazuje na właściwe miejsce |

Format zapasowy (agent):  
`https://www.google.com/maps/search/?api=1&query=<lat>,<lng>`

## 3. Plan dnia

| Pole | Wymagane |
|------|----------|
| `daySummary` | Każdy `days[]` — 2–4 zdania: logistyka, kolejność, plan B |
| `returnTransport` | Dni wycieczkowe poza Palermo |
| `blocks[].id` | Unikalne w całym `trip.json` (`d1-…`, `d2-…`) |
| `heroImage` | Opcjonalne w JSON (Canvas); **aplikacja React go nie renderuje** |

## 4. UI / stan (po implementacji)

| AC | Oczekiwane |
|----|------------|
| Zmiana dnia (1→2→3) | **Nie** pokazuje szczegółów miejsca z innego dnia |
| Brak osobnego „hero” + panelu + lista | Tylko **lista rozwijana** (accordion) |
| Klik w kartę | Rozwija galerię + opis + Maps; drugi klik zwija |
| `?place=` | Czyszczone przy zmianie `dayIndex` |

## 5. Checklist agenta (skrót)

```
[ ] curl/HEAD — wszystkie imageUrl planu = 200
[ ] daySummary × liczba dni
[ ] googleMapsUrl (lub lat/lng) × wszystkie miejsca
[ ] Brak duplikatów URL w images[]
[ ] npm run build OK
[ ] Ręcznie: dzień 3 nie pokazuje miejsca z dnia 1 po przełączeniu
[ ] Ręcznie: rozwijana karta — jedna galeria, bez drugiego panelu u góry
```

Powiązane: [ui-spec.md](ui-spec.md), [react-app-template.md](../../react-app-template.md).
