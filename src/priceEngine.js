// priceEngine.js
// Deterministic price simulation for the Eastern Hemisphere route network.
// PRODUCTION: Replace getLegPrice() with real Amadeus API calls.
// See README.md for Amadeus integration instructions.

import { AIRPORTS } from './airports.js';

// ── Region-pair base price ranges (USD) ──────────────────────────────────────
const REGION_BASE = {
  "SEA-SEA": [50, 130],
  "SEA-SAS": [80, 200],
  "SEA-CAS": [180, 380],
  "SEA-MEA": [150, 310],
  "SEA-EAF": [360, 680],
  "SEA-NAF": [400, 780],
  "SEA-SAF": [460, 860],
  "SEA-EUR": [300, 650],
  "SEA-OCE": [100, 300],
  "SAS-SAS": [40, 130],
  "SAS-CAS": [130, 290],
  "SAS-MEA": [110, 260],
  "SAS-EAF": [280, 580],
  "SAS-NAF": [320, 650],
  "SAS-SAF": [430, 820],
  "SAS-EUR": [260, 560],
  "SAS-OCE": [380, 700],
  "CAS-CAS": [60, 160],
  "CAS-MEA": [140, 290],
  "CAS-EAF": [290, 540],
  "CAS-NAF": [270, 510],
  "CAS-EUR": [190, 430],
  "CAS-SAF": [480, 820],
  "MEA-MEA": [80, 200],
  "MEA-EAF": [170, 360],
  "MEA-NAF": [150, 330],
  "MEA-SAF": [310, 600],
  "MEA-EUR": [170, 400],
  "EAF-EAF": [70, 180],
  "EAF-NAF": [250, 500],
  "EAF-SAF": [170, 360],
  "EAF-EUR": [370, 700],
  "NAF-NAF": [60, 160],
  "NAF-SAF": [390, 740],
  "NAF-EUR": [120, 300],
  "SAF-SAF": [80, 200],
  "SAF-EUR": [360, 700],
  "EUR-EUR": [40, 170],
  "OCE-OCE": [80, 220],
  "OCE-MEA": [460, 860],
  "OCE-EAF": [540, 960],
  "OCE-NAF": [600, 1050],
  "OCE-SAF": [480, 880],
  "OCE-EUR": [660, 1180],
  "OCE-SAS": [360, 700],
  "OCE-CAS": [500, 900],
};

// ── Hub cost factors (real-world inspired) ────────────────────────────────────
// <1.0 means cheaper to fly through this airport. Based on known budget carrier
// bases, airline competition, and geographical position on major trunk routes.
const HUB_FACTOR = {
  IST: 0.66,  // Turkish Airlines — notoriously cheap global connections
  KUL: 0.70,  // AirAsia mega-hub
  ADD: 0.72,  // Ethiopian Airlines — cheapest Africa hub
  BUD: 0.74,  // Wizz Air base — ultra-cheap EU connections
  WAW: 0.75,  // LOT + Wizz Air
  CMN: 0.75,  // Royal Air Maroc — great EU↔Africa prices
  AMM: 0.76,  // Royal Jordanian + ultra-low budget carriers
  ATH: 0.77,  // Aegean + Ryanair
  NBO: 0.78,  // Kenya Airways hub
  DEL: 0.78,  // IndiGo / Air India competition
  LIS: 0.79,  // TAP — best EU↔Africa connector
  MXP: 0.80,  // Ryanair hub — Northern Italy
  BKK: 0.80,  // Thai Airways + budget carriers
  CAI: 0.81,  // EgyptAir
  FCO: 0.82,  // ITA Airways
  DOH: 0.82,  // Qatar Airways
  DXB: 0.83,  // Emirates — good but can be pricey
  AMS: 0.84,  // KLM
  VIE: 0.84,  // Austrian + Wizz Air
  SIN: 0.85,  // Singapore Airlines — quality hub
};

// ── Airline lookup ────────────────────────────────────────────────────────────
const REGION_CARRIERS = {
  SEA: ["AirAsia", "Thai Airways", "Vietnam Airlines", "Malaysia Airlines", "Batik Air", "Jetstar Asia"],
  SAS: ["Air India", "IndiGo", "SriLankan Airlines", "Biman Bangladesh", "GoFirst"],
  CAS: ["Air Astana", "Uzbekistan Airways", "Georgian Airways", "Armavia"],
  MEA: ["Emirates", "Qatar Airways", "Etihad", "flydubai", "Air Arabia", "Oman Air", "Royal Jordanian"],
  EAF: ["Ethiopian Airlines", "Kenya Airways", "Precision Air", "RwandAir"],
  NAF: ["Royal Air Maroc", "EgyptAir", "Tunisair", "Air Algérie", "Air Côte d'Ivoire", "Air Peace"],
  SAF: ["South African Airways", "Kulula", "FlySafair", "airlink"],
  EUR: ["Turkish Airlines", "Ryanair", "Wizz Air", "KLM", "Air France", "Lufthansa", "TAP", "ITA Airways", "Aegean"],
  OCE: ["Qantas", "Jetstar", "Air New Zealand", "Virgin Australia"],
};

// ── Flight duration table (minutes) ──────────────────────────────────────────
const DURATION_MAP = {
  "SEA-SEA": [55, 200], "SEA-SAS": [130, 260], "SEA-CAS": [340, 520],
  "SEA-MEA": [340, 500], "SEA-EAF": [500, 700], "SEA-NAF": [600, 800],
  "SEA-SAF": [640, 860], "SEA-EUR": [580, 780], "SEA-OCE": [200, 420],
  "SAS-SAS": [60, 180], "SAS-CAS": [200, 380], "SAS-MEA": [160, 300],
  "SAS-EAF": [380, 580], "SAS-NAF": [500, 700], "SAS-SAF": [560, 780],
  "SAS-EUR": [460, 660], "SAS-OCE": [520, 760],
  "CAS-CAS": [60, 160], "CAS-MEA": [160, 320], "CAS-EUR": [200, 420],
  "MEA-MEA": [60, 200], "MEA-EAF": [200, 380], "MEA-NAF": [160, 340],
  "MEA-SAF": [460, 640], "MEA-EUR": [220, 420],
  "EAF-EAF": [60, 180], "EAF-NAF": [340, 520], "EAF-SAF": [200, 380],
  "EAF-EUR": [460, 660], "NAF-NAF": [55, 160], "NAF-SAF": [520, 740],
  "NAF-EUR": [140, 300], "SAF-SAF": [60, 160], "SAF-EUR": [580, 760],
  "EUR-EUR": [80, 240], "OCE-OCE": [120, 300], "OCE-MEA": [620, 880],
  "OCE-SAS": [500, 760], "OCE-EUR": [900, 1200],
};

// ── Utility: deterministic hash ───────────────────────────────────────────────
function hash(str) {
  let h = 5381;
  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) + h) ^ str.charCodeAt(i);
  }
  return Math.abs(h >>> 0);
}

function getRegion(code) {
  return AIRPORTS[code]?.region || "EUR";
}

function regionKey(r1, r2) {
  return r1 <= r2 ? `${r1}-${r2}` : `${r2}-${r1}`;
}

// ── Core price function ───────────────────────────────────────────────────────
// In production: replace this with Amadeus flight-offers-price API call.
// endpoint: GET /v2/shopping/flight-offers
// params: originLocationCode, destinationLocationCode, departureDate, adults
export function getLegPrice(from, to) {
  if (from === to) return 0;
  const r1 = getRegion(from);
  const r2 = getRegion(to);
  const key = regionKey(r1, r2);
  const [min, max] = REGION_BASE[key] || [200, 600];
  
  // Deterministic variance based on airport pair
  const seed = hash(from + to);
  const t = (seed % 1000) / 1000;
  const base = Math.round(min + t * (max - min));

  // Apply hub discount — cheaper if EITHER endpoint is a budget hub
  const f1 = HUB_FACTOR[from] ?? 1.0;
  const f2 = HUB_FACTOR[to] ?? 1.0;
  const factor = 0.6 + Math.min(f1, f2) * 0.4;

  return Math.round(base * factor);
}

export function getAirline(from, to) {
  const r1 = getRegion(from);
  const r2 = getRegion(to);
  // Prefer the origin region's carriers
  const pool = [...(REGION_CARRIERS[r1] || []), ...(REGION_CARRIERS[r2] || [])];
  const unique = [...new Set(pool)];
  return unique[hash(from + to + "airline") % unique.length] || "Unknown";
}

export function getFlightDuration(from, to) {
  const r1 = getRegion(from);
  const r2 = getRegion(to);
  const key = regionKey(r1, r2);
  const [min, max] = DURATION_MAP[key] || [240, 600];
  const seed = hash(from + to + "dur");
  return Math.round(min + (seed % (max - min + 1)));
}

export function formatDuration(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}
