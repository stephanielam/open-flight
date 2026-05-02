import { useState, useRef, useEffect, useCallback } from "react";
import { AIRPORTS, searchAirports } from "./airports.js";
import { formatDuration } from "./priceEngine.js";
import { findRoutes } from "./routeFinder.js";

// ── Sub-components ────────────────────────────────────────────────────────────

function AirportInput({ label, value, onChange, placeholder }) {
  const [query, setQuery] = useState(value ? `${value} — ${AIRPORTS[value]?.city}` : "");
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handler(e) {
      if (!ref.current?.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  function handleChange(e) {
    const q = e.target.value;
    setQuery(q);
    const found = searchAirports(q);
    setResults(found);
    setOpen(found.length > 0);
    if (!q) onChange(null);
  }

  function select(code) {
    const ap = AIRPORTS[code];
    setQuery(`${code} — ${ap.city}`);
    onChange(code);
    setResults([]);
    setOpen(false);
  }

  return (
    <div ref={ref} style={{ position: "relative", flex: 1 }}>
      <div style={{ fontSize: 10, letterSpacing: "0.12em", color: "var(--text3)", textTransform: "uppercase", marginBottom: 6, fontFamily: "var(--mono)" }}>{label}</div>
      <input
        value={query}
        onChange={handleChange}
        onFocus={() => query && setOpen(results.length > 0)}
        placeholder={placeholder}
        style={{
          width: "100%",
          background: "var(--bg3)",
          border: "1px solid var(--border2)",
          borderRadius: 8,
          padding: "12px 14px",
          fontSize: 15,
          color: "var(--text)",
          outline: "none",
          transition: "border-color 0.15s",
        }}
        onMouseOver={e => e.target.style.borderColor = "var(--amber)"}
        onMouseOut={e => e.target.style.borderColor = "var(--border2)"}
        onFocusCapture={e => e.target.style.borderColor = "var(--amber)"}
        onBlur={e => e.target.style.borderColor = "var(--border2)"}
      />
      {open && (
        <div style={{
          position: "absolute", top: "100%", left: 0, right: 0, zIndex: 100,
          background: "var(--bg3)", border: "1px solid var(--border2)",
          borderRadius: 8, marginTop: 4, overflow: "hidden",
          boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
        }}>
          {results.map(ap => (
            <div
              key={ap.code}
              onMouseDown={() => select(ap.code)}
              style={{
                display: "flex", alignItems: "center", gap: 12,
                padding: "10px 14px", cursor: "pointer",
                borderBottom: "1px solid var(--border)",
                transition: "background 0.1s",
              }}
              onMouseOver={e => e.currentTarget.style.background = "var(--bg2)"}
              onMouseOut={e => e.currentTarget.style.background = "transparent"}
            >
              <span style={{ fontFamily: "var(--mono)", fontWeight: 500, color: "var(--amber)", fontSize: 13, minWidth: 36 }}>{ap.code}</span>
              <div>
                <div style={{ fontSize: 14, color: "var(--text)" }}>{ap.city}</div>
                <div style={{ fontSize: 11, color: "var(--text2)" }}>{ap.name}, {ap.country}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function RouteTimeline({ legs, layovers = [] }) {
  return (
    <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 0, margin: "14px 0 8px" }}>
      {legs.map((leg, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center" }}>
          {/* Origin node */}
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: "var(--mono)", fontWeight: 500, fontSize: 15, color: "var(--text)" }}>{leg.from}</div>
            <div style={{ fontSize: 10, color: "var(--text2)", marginTop: 2 }}>{AIRPORTS[leg.from]?.city}</div>
          </div>
          {/* Flight segment */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", margin: "0 10px", minWidth: 90 }}>
            <div style={{ fontSize: 10, color: "var(--text2)", fontFamily: "var(--mono)", marginBottom: 3, whiteSpace: "nowrap" }}>{formatDuration(leg.duration)}</div>
            <div style={{ display: "flex", alignItems: "center", width: "100%" }}>
              <div style={{ flex: 1, height: 1, background: "var(--border2)" }} />
              <div style={{ fontSize: 8, color: "var(--teal)", margin: "0 4px" }}>▶</div>
              <div style={{ flex: 1, height: 1, background: "var(--border2)" }} />
            </div>
            <div style={{ fontSize: 10, color: "var(--teal)", marginTop: 3, whiteSpace: "nowrap" }}>{leg.airline}</div>
          </div>
          {/* If this isn't the last leg, show destination node + layover badge */}
          {i < legs.length - 1 && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginRight: 10 }}>
              <div style={{ fontFamily: "var(--mono)", fontWeight: 500, fontSize: 15, color: "var(--amber)" }}>{leg.to}</div>
              <div style={{ fontSize: 10, color: "var(--text2)", marginTop: 2 }}>{AIRPORTS[leg.to]?.city}</div>
              {layovers[i] && (
                <div style={{
                  fontSize: 10, fontFamily: "var(--mono)", color: "var(--text2)",
                  background: "var(--amber-dim)", border: "1px solid rgba(245,166,35,0.2)",
                  borderRadius: 4, padding: "2px 6px", marginTop: 4, whiteSpace: "nowrap",
                }}>
                  {formatDuration(layovers[i].duration)} layover
                </div>
              )}
            </div>
          )}
        </div>
      ))}
      {/* Final destination */}
      {legs.length > 0 && (
        <div style={{ textAlign: "center" }}>
          <div style={{ fontFamily: "var(--mono)", fontWeight: 500, fontSize: 15, color: "var(--text)" }}>{legs[legs.length - 1].to}</div>
          <div style={{ fontSize: 10, color: "var(--text2)", marginTop: 2 }}>{AIRPORTS[legs[legs.length - 1].to]?.city}</div>
        </div>
      )}
    </div>
  );
}

function RouteCard({ route, rank, directPrice }) {
  const isCheapest = rank === 0;
  const typeMeta = {
    DIRECT: { label: "direct", color: "var(--text2)", bg: "var(--bg3)" },
    SPLIT:  { label: "split ticket", color: "var(--teal)", bg: "var(--teal-dim)" },
    MULTI:  { label: "multi-hop", color: "var(--amber)", bg: "var(--amber-dim)" },
  }[route.type];

  // Build Google Flights links for each leg
  function gflightsUrl(from, to) {
    return `https://www.google.com/travel/flights?q=Flights+from+${from}+to+${to}`;
  }

  return (
    <div style={{
      background: "var(--bg2)",
      border: `1px solid ${isCheapest ? "rgba(245,166,35,0.35)" : "var(--border)"}`,
      borderRadius: 12,
      padding: "18px 20px",
      marginBottom: 10,
      position: "relative",
      transition: "border-color 0.15s",
    }}
      onMouseOver={e => e.currentTarget.style.borderColor = isCheapest ? "rgba(245,166,35,0.6)" : "var(--border2)"}
      onMouseOut={e => e.currentTarget.style.borderColor = isCheapest ? "rgba(245,166,35,0.35)" : "var(--border)"}
    >
      {isCheapest && (
        <div style={{
          position: "absolute", top: -1, left: 20,
          background: "var(--amber)", color: "#000", fontSize: 10,
          fontFamily: "var(--mono)", fontWeight: 500, letterSpacing: "0.08em",
          padding: "3px 10px", borderRadius: "0 0 6px 6px",
        }}>CHEAPEST</div>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        {/* Left: route info */}
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: isCheapest ? 10 : 0 }}>
            <span style={{
              fontSize: 11, fontFamily: "var(--mono)", letterSpacing: "0.06em",
              color: typeMeta.color, background: typeMeta.bg,
              padding: "3px 8px", borderRadius: 4, textTransform: "uppercase",
            }}>{typeMeta.label}</span>
            {route.tag && (
              <span style={{ fontSize: 11, color: "var(--text3)", fontFamily: "var(--mono)" }}>— book each leg separately</span>
            )}
          </div>

          <RouteTimeline legs={route.legs} layovers={route.layovers} />

          <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
            <span style={{ fontSize: 12, color: "var(--text2)", fontFamily: "var(--mono)" }}>
              total {formatDuration(route.totalDuration)}
            </span>
            {route.legs.map((leg, i) => (
              <span key={i} style={{ fontSize: 12, color: "var(--text3)", fontFamily: "var(--mono)" }}>
                {leg.from}→{leg.to}: ${leg.price}
              </span>
            ))}
          </div>
        </div>

        {/* Right: price + actions */}
        <div style={{ textAlign: "right", marginLeft: 20, flexShrink: 0 }}>
          <div style={{ fontSize: 28, fontWeight: 600, fontFamily: "var(--mono)", color: route.savings > 0 ? "var(--amber)" : "var(--text)", lineHeight: 1 }}>
            ${route.total}
          </div>
          {route.savings > 0 && (
            <div style={{ fontSize: 12, color: "var(--green)", fontFamily: "var(--mono)", marginTop: 4 }}>
              saves ${route.savings} ({route.savingsPct}%)
            </div>
          )}
          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 12 }}>
            {route.legs.map((leg, i) => (
              <a
                key={i}
                href={gflightsUrl(leg.from, leg.to)}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "block", fontSize: 12, fontFamily: "var(--mono)",
                  color: "var(--text2)", textDecoration: "none",
                  background: "var(--bg3)", border: "1px solid var(--border2)",
                  borderRadius: 6, padding: "6px 10px", whiteSpace: "nowrap",
                  transition: "all 0.15s",
                }}
                onMouseOver={e => { e.currentTarget.style.borderColor = "var(--teal)"; e.currentTarget.style.color = "var(--teal)"; }}
                onMouseOut={e => { e.currentTarget.style.borderColor = "var(--border2)"; e.currentTarget.style.color = "var(--text2)"; }}
              >
                {leg.from} → {leg.to} ↗
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function LoadingSpinner() {
  return (
    <div style={{ textAlign: "center", padding: "60px 0" }}>
      <div style={{
        display: "inline-block", width: 32, height: 32,
        border: "2px solid var(--border2)",
        borderTopColor: "var(--amber)",
        borderRadius: "50%",
        animation: "spin 0.8s linear infinite",
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <div style={{ marginTop: 16, fontSize: 13, color: "var(--text2)", fontFamily: "var(--mono)" }}>
        scanning all routes...
      </div>
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────

export default function App() {
  const [from, setFrom] = useState(null);
  const [to, setTo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [routes, setRoutes] = useState(null);
  const [sortBy, setSortBy] = useState("price"); // price | savings | duration
  const [filterType, setFilterType] = useState("all"); // all | DIRECT | SPLIT | MULTI

  function handleSearch() {
    if (!from || !to) return;
    setLoading(true);
    setRoutes(null);
    // Simulate async API call latency
    setTimeout(() => {
      const found = findRoutes(from, to);
      setRoutes(found);
      setLoading(false);
    }, 900 + Math.random() * 600);
  }

  const directPrice = routes?.find(r => r.type === "DIRECT")?.total ?? null;

  const displayed = routes
    ? routes
        .filter(r => filterType === "all" || r.type === filterType)
        .sort((a, b) => {
          if (sortBy === "price") return a.total - b.total;
          if (sortBy === "savings") return b.savings - a.savings;
          if (sortBy === "duration") return a.totalDuration - b.totalDuration;
          return 0;
        })
    : [];

  const splitCount = routes?.filter(r => r.type !== "DIRECT").length ?? 0;
  const maxSavings = routes ? Math.max(...routes.map(r => r.savings)) : 0;

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      {/* ── Header ── */}
      <header style={{
        borderBottom: "1px solid var(--border)",
        padding: "0 32px",
        display: "flex", alignItems: "center", gap: 20,
        height: 56,
      }}>
        <span style={{ fontFamily: "var(--mono)", fontWeight: 500, fontSize: 16, color: "var(--amber)", letterSpacing: "-0.01em" }}>
          open<span style={{ color: "var(--text)" }}>routes</span>
        </span>
        <span style={{ fontSize: 12, color: "var(--text3)", fontFamily: "var(--mono)" }}>
          find every path. including the ones skyscanner misses.
        </span>
      </header>

      <main style={{ maxWidth: 860, margin: "0 auto", padding: "40px 24px 80px" }}>
        {/* ── Search panel ── */}
        <div style={{
          background: "var(--bg2)",
          border: "1px solid var(--border2)",
          borderRadius: 14,
          padding: "24px",
          marginBottom: 32,
        }}>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
            <AirportInput
              label="FROM"
              value={from}
              onChange={setFrom}
              placeholder="City or airport code..."
            />
            <button
              onClick={() => { setFrom(to); setTo(from); setRoutes(null); }}
              style={{
                width: 38, height: 38, borderRadius: 8,
                background: "var(--bg3)", border: "1px solid var(--border2)",
                color: "var(--text2)", fontSize: 16, flexShrink: 0, marginBottom: 0,
                transition: "all 0.15s", alignSelf: "flex-end",
              }}
              onMouseOver={e => { e.currentTarget.style.borderColor = "var(--amber)"; e.currentTarget.style.color = "var(--amber)"; }}
              onMouseOut={e => { e.currentTarget.style.borderColor = "var(--border2)"; e.currentTarget.style.color = "var(--text2)"; }}
              title="Swap airports"
            >⇄</button>
            <AirportInput
              label="TO"
              value={to}
              onChange={setTo}
              placeholder="City or airport code..."
            />
            <button
              onClick={handleSearch}
              disabled={!from || !to || loading}
              style={{
                padding: "0 28px", height: 46, borderRadius: 8, alignSelf: "flex-end",
                background: from && to && !loading ? "var(--amber)" : "var(--bg3)",
                color: from && to && !loading ? "#000" : "var(--text3)",
                fontFamily: "var(--mono)", fontWeight: 500, fontSize: 14,
                border: "1px solid transparent", cursor: from && to ? "pointer" : "not-allowed",
                transition: "all 0.15s", whiteSpace: "nowrap", flexShrink: 0,
              }}
            >
              {loading ? "scanning..." : "find routes"}
            </button>
          </div>

          {/* Demo suggestions */}
          {!routes && !loading && (
            <div style={{ marginTop: 16, display: "flex", gap: 8, flexWrap: "wrap" }}>
              <span style={{ fontSize: 11, color: "var(--text3)", fontFamily: "var(--mono)", alignSelf: "center" }}>try:</span>
              {[
                ["BKK", "CMN"],
                ["SYD", "LIS"],
                ["DEL", "LOS"],
                ["BKK", "FCO"],
                ["SIN", "JNB"],
              ].map(([f, t]) => (
                <button
                  key={f + t}
                  onClick={() => { setFrom(f); setTo(t); }}
                  style={{
                    fontSize: 11, fontFamily: "var(--mono)",
                    color: "var(--text2)", background: "var(--bg3)",
                    border: "1px solid var(--border)", borderRadius: 6,
                    padding: "4px 10px", transition: "all 0.15s",
                  }}
                  onMouseOver={e => { e.currentTarget.style.borderColor = "var(--amber)"; e.currentTarget.style.color = "var(--amber)"; }}
                  onMouseOut={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--text2)"; }}
                >
                  {f} → {t}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── Loading ── */}
        {loading && <LoadingSpinner />}

        {/* ── Results ── */}
        {routes && !loading && (
          <>
            {/* Summary bar */}
            <div style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              marginBottom: 16, flexWrap: "wrap", gap: 12,
            }}>
              <div style={{ display: "flex", gap: 20 }}>
                <div>
                  <div style={{ fontSize: 11, color: "var(--text3)", fontFamily: "var(--mono)", textTransform: "uppercase", letterSpacing: "0.08em" }}>routes found</div>
                  <div style={{ fontSize: 22, fontWeight: 600, fontFamily: "var(--mono)", color: "var(--text)" }}>{routes.length}</div>
                </div>
                {splitCount > 0 && (
                  <div>
                    <div style={{ fontSize: 11, color: "var(--text3)", fontFamily: "var(--mono)", textTransform: "uppercase", letterSpacing: "0.08em" }}>split-ticket options</div>
                    <div style={{ fontSize: 22, fontWeight: 600, fontFamily: "var(--mono)", color: "var(--teal)" }}>{splitCount}</div>
                  </div>
                )}
                {maxSavings > 0 && (
                  <div>
                    <div style={{ fontSize: 11, color: "var(--text3)", fontFamily: "var(--mono)", textTransform: "uppercase", letterSpacing: "0.08em" }}>max savings</div>
                    <div style={{ fontSize: 22, fontWeight: 600, fontFamily: "var(--mono)", color: "var(--green)" }}>${maxSavings}</div>
                  </div>
                )}
              </div>

              {/* Controls */}
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {/* Filter */}
                {["all", "DIRECT", "SPLIT", "MULTI"].map(f => (
                  <button
                    key={f}
                    onClick={() => setFilterType(f)}
                    style={{
                      fontSize: 11, fontFamily: "var(--mono)", letterSpacing: "0.06em",
                      padding: "5px 10px", borderRadius: 6,
                      background: filterType === f ? "var(--amber-dim)" : "var(--bg3)",
                      border: `1px solid ${filterType === f ? "rgba(245,166,35,0.4)" : "var(--border)"}`,
                      color: filterType === f ? "var(--amber)" : "var(--text2)",
                      transition: "all 0.15s",
                    }}
                  >
                    {f === "all" ? "all" : f === "DIRECT" ? "direct" : f === "SPLIT" ? "split ticket" : "multi-hop"}
                  </button>
                ))}
                <div style={{ width: 1, background: "var(--border)" }} />
                {/* Sort */}
                {["price", "savings", "duration"].map(s => (
                  <button
                    key={s}
                    onClick={() => setSortBy(s)}
                    style={{
                      fontSize: 11, fontFamily: "var(--mono)",
                      padding: "5px 10px", borderRadius: 6,
                      background: sortBy === s ? "var(--bg3)" : "transparent",
                      border: `1px solid ${sortBy === s ? "var(--border2)" : "transparent"}`,
                      color: sortBy === s ? "var(--text)" : "var(--text3)",
                      transition: "all 0.15s",
                    }}
                  >
                    ↕ {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Note */}
            {splitCount > 0 && (
              <div style={{
                background: "var(--teal-dim)", border: "1px solid rgba(45,212,191,0.2)",
                borderRadius: 8, padding: "10px 14px", marginBottom: 16,
                fontSize: 12, color: "var(--teal)", fontFamily: "var(--mono)",
                display: "flex", gap: 8, alignItems: "flex-start",
              }}>
                <span style={{ flexShrink: 0 }}>ℹ</span>
                <span>
                  Split-ticket routes book each leg separately. If one flight is delayed you may miss the connection —
                  check cancellation policies and allow generous layovers. Prices shown are mock estimates;
                  click the links to verify real prices on Google Flights.
                </span>
              </div>
            )}

            {/* Route cards */}
            {displayed.length === 0 ? (
              <div style={{ textAlign: "center", padding: 40, color: "var(--text3)", fontFamily: "var(--mono)" }}>
                no routes match this filter
              </div>
            ) : (
              displayed.map((route, i) => (
                <RouteCard
                  key={route.id}
                  route={route}
                  rank={i}
                  directPrice={directPrice}
                />
              ))
            )}
          </>
        )}

        {/* ── Empty state ── */}
        {!routes && !loading && (
          <div style={{ textAlign: "center", paddingTop: 60 }}>
            <div style={{ fontSize: 48, marginBottom: 20 }}>✈</div>
            <div style={{ fontSize: 16, color: "var(--text2)", marginBottom: 8 }}>
              Search any two airports
            </div>
            <div style={{ fontSize: 13, color: "var(--text3)", fontFamily: "var(--mono)", maxWidth: 420, margin: "0 auto" }}>
              We check direct flights, then combine separate tickets through every hub in the network to find routes Skyscanner won't show you.
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
