# OpenRoutes ✈

Find the cheapest flights including split-ticket multi-hop routes that Skyscanner misses.

**Example:** BKK → MXP → CMN may be 40% cheaper than a direct BKK → CMN ticket.

---

## Quick start

```bash
cd openroutes
npm install
npm run dev
```

Open http://localhost:5173

---

## How it works

The route engine searches three tiers:

1. **Direct** — A → Z (baseline price)
2. **Split ticket (1 stop)** — Checks all ~55 hub airports as potential waypoints. If A→H + H→Z saves >8% vs direct, it surfaces as a split ticket option.
3. **Multi-hop (2 stops)** — Combines the best 1-stop hubs and adds a second waypoint. Only shown if savings exceed 13%.

Results are ranked by total price. Split-ticket routes link out to Google Flights for each leg separately — you book them independently.

---

## Plug in real prices (Amadeus API)

Currently runs on deterministic mock prices. To use real data:

### 1. Get Amadeus credentials

Sign up at https://developers.amadeus.com (free tier available).

Create a `.env` file:
```
VITE_AMADEUS_CLIENT_ID=your_client_id
VITE_AMADEUS_CLIENT_SECRET=your_client_secret
```

### 2. Get an access token

```js
// src/amadeus.js
async function getToken() {
  const res = await fetch("https://test.api.amadeus.com/v1/security/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `grant_type=client_credentials&client_id=${import.meta.env.VITE_AMADEUS_CLIENT_ID}&client_secret=${import.meta.env.VITE_AMADEUS_CLIENT_SECRET}`,
  });
  const data = await res.json();
  return data.access_token;
}
```

### 3. Replace getLegPrice() in priceEngine.js

```js
export async function getLegPrice(from, to, date) {
  const token = await getToken();
  const res = await fetch(
    `https://test.api.amadeus.com/v2/shopping/flight-offers?originLocationCode=${from}&destinationLocationCode=${to}&departureDate=${date}&adults=1&max=1`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  const data = await res.json();
  return data.data?.[0]?.price?.grandTotal ?? null;
}
```

### 4. Add a backend proxy (recommended)

To avoid CORS issues and protect your API keys, add a simple Express backend:

```bash
npm install express node-fetch
```

```js
// server.js
import express from "express";
const app = express();

app.get("/api/price/:from/:to/:date", async (req, res) => {
  const { from, to, date } = req.params;
  // fetch from Amadeus here
  res.json({ price: 420 });
});

app.listen(3001);
```

### Rate limiting

The route algorithm checks ~55 airports per search (1-stop) + up to ~275 combinations (2-stop). That's 330 potential API calls per search — way beyond Amadeus free tier limits.

**Recommended approach:**
- Cache results in SQLite for 2 hours per route pair
- Pre-fetch prices for the top 20 "cheap corridor" hub combinations nightly
- Only fetch live prices for the top 10 candidates

---

## File structure

```
src/
  airports.js     — Eastern hemisphere airport data + search function
  priceEngine.js  — Price simulation (replace with Amadeus calls)
  routeFinder.js  — Core BFS split-ticket discovery algorithm
  App.jsx         — Full UI: search, results, filtering, sorting
  index.css       — CSS variables + global reset
```

---

## Extending the airport graph

Add airports to `src/airports.js`:

```js
XYZ: { name: "Airport Name", city: "City", country: "Country", flag: "🏳", region: "EUR" }
```

Region codes: `SEA SAS CAS MEA EAF NAF SAF EUR OCE`

Add the new region pair price range to `REGION_BASE` in `priceEngine.js` if needed.
