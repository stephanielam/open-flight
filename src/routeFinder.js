// routeFinder.js
// Core algorithm: discovers cheap split-ticket multi-hop routes that
// standard search engines ignore. Treats every hub as a potential waypoint
// and combines separate tickets to find savings.

import { ALL_CODES } from './airports.js';
import { getLegPrice, getAirline, getFlightDuration } from './priceEngine.js';

const MIN_LAYOVER = 90;   // minimum layover in minutes
const MAX_LAYOVER = 2880; // max 48 hours
const SAVINGS_THRESHOLD = 0.08; // only show if saves >8%
const MAX_RESULTS = 12;

function makeLeg(from, to) {
  return {
    from,
    to,
    price: getLegPrice(from, to),
    airline: getAirline(from, to),
    duration: getFlightDuration(from, to),
  };
}

// Simulate a realistic layover duration at hub airport
function layoverAt(hub) {
  // Known airports with longer minimum connection times
  const MIN_CONNECT = {
    DXB: 90, DOH: 75, LHR: 90, CDG: 90, AMS: 60,
    IST: 60, FCO: 75, MAD: 60, BKK: 60, SIN: 60,
  };
  const base = MIN_CONNECT[hub] || 90;
  return base + Math.floor(Math.random() * 120); // 90–210 min typical layover
}

// ── MAIN EXPORT ───────────────────────────────────────────────────────────────
export function findRoutes(origin, destination) {
  if (!origin || !destination || origin === destination) return [];

  const results = [];
  const directLeg = makeLeg(origin, destination);
  const directPrice = directLeg.price;

  // 1. Direct route (baseline)
  results.push({
    id: `${origin}→${destination}`,
    type: "DIRECT",
    legs: [directLeg],
    total: directPrice,
    totalDuration: directLeg.duration,
    savings: 0,
    savingsPct: 0,
    tag: null,
  });

  // 2. Single-stop split ticket: A → H → Z
  // Check every hub airport as a potential waypoint
  const oneStopCandidates = ALL_CODES
    .filter(h => h !== origin && h !== destination)
    .map(hub => {
      const leg1 = makeLeg(origin, hub);
      const leg2 = makeLeg(hub, destination);
      const total = leg1.price + leg2.price;
      const savings = directPrice - total;
      const layover = layoverAt(hub);
      const totalDuration = leg1.duration + layover + leg2.duration;
      return { hub, leg1, leg2, total, savings, layover, totalDuration };
    })
    .filter(r => r.savings > directPrice * SAVINGS_THRESHOLD)
    .sort((a, b) => b.savings - a.savings); // best savings first

  for (const r of oneStopCandidates.slice(0, 8)) {
    results.push({
      id: `${origin}→${r.hub}→${destination}`,
      type: "SPLIT",
      legs: [r.leg1, r.leg2],
      total: r.total,
      totalDuration: r.totalDuration,
      savings: r.savings,
      savingsPct: Math.round((r.savings / directPrice) * 100),
      tag: "BOOK SEPARATELY",
      layovers: [{ airport: r.hub, duration: r.layover }],
    });
  }

  // 3. Two-stop split ticket: A → H1 → H2 → Z
  // Only run if there are at least some good 1-stop options
  // (avoids combinatorial explosion — uses top hubs from step 2)
  const bestHubs = oneStopCandidates.slice(0, 5).map(r => r.hub);

  for (const h1 of bestHubs) {
    for (const h2 of ALL_CODES) {
      if (h2 === origin || h2 === destination || h2 === h1) continue;
      const leg1 = makeLeg(origin, h1);
      const leg2 = makeLeg(h1, h2);
      const leg3 = makeLeg(h2, destination);
      const total = leg1.price + leg2.price + leg3.price;
      const savings = directPrice - total;
      if (savings < directPrice * (SAVINGS_THRESHOLD + 0.05)) continue; // higher bar for 2-stop
      const l1 = layoverAt(h1);
      const l2 = layoverAt(h2);
      const totalDuration = leg1.duration + l1 + leg2.duration + l2 + leg3.duration;

      results.push({
        id: `${origin}→${h1}→${h2}→${destination}`,
        type: "MULTI",
        legs: [leg1, leg2, leg3],
        total,
        totalDuration,
        savings,
        savingsPct: Math.round((savings / directPrice) * 100),
        tag: "BOOK SEPARATELY",
        layovers: [
          { airport: h1, duration: l1 },
          { airport: h2, duration: l2 },
        ],
      });
    }
  }

  // Sort all results by total price, deduplicate, cap at MAX_RESULTS
  const seen = new Set();
  const sorted = results
    .sort((a, b) => a.total - b.total)
    .filter(r => {
      if (seen.has(r.id)) return false;
      seen.add(r.id);
      return true;
    })
    .slice(0, MAX_RESULTS);

  return sorted;
}
