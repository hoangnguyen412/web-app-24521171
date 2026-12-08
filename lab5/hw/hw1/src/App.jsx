import { useMemo, useState } from "react";
import { ReelCard } from "./components/ReelCard.jsx";
import { ContextPanel } from "./components/ContextPanel.jsx";
import { useReels } from "./hooks/useReels.js";
import { filterReels, PLAYERS, STAGES } from "./lib/reels.js";
import { ZONES } from "./lib/telemetry.js";

const dataMode = import.meta.env.VITE_DATA_MODE || "api";
const dataUrl =
  dataMode === "demo"
    ? "/fixtures/reels.json"
    : `${import.meta.env.VITE_API_BASE_URL || ""}/api/v2/reels`;

function FilterGroup({ label, values, value, onChange, className }) {
  return (
    <div
      className={`filter-group ${className}`}
      role="group"
      aria-label={label}
    >
      <span className="section-label">{label}</span>
      <div
        className={`filter-list ${className === "stage-filter" ? "stage-list" : ""}`}
      >
        {values.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={value === option}
            onClick={() => onChange(option)}
          >
            {option === "all" ? `All ${label.toLowerCase()}` : option}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const { reels, status, error, retry } = useReels(dataUrl);
  const [player, setPlayer] = useState("all");
  const [stage, setStage] = useState("all");
  const [zoneId, setZoneId] = useState(ZONES[0].id);
  const zone = ZONES.find((item) => item.id === zoneId);
  const filteredReels = useMemo(
    () => filterReels(reels, player, stage),
    [reels, player, stage],
  );
  const resetFilters = () => {
    setPlayer("all");
    setStage("all");
  };
  return (
    <div className="app-shell">
      <a className="skip-link" href="#reels-feed">
        Skip to reels
      </a>
      <aside className="sidebar" aria-label="Archive controls">
        <div>
          <div className="brand">
            <span className="brand-mark">⌗</span> frame
            <span className="muted">.</span>
            <small>REELS</small>
          </div>
          <div className="project-name">The telemetry archive</div>
        </div>
        <FilterGroup
          label="Players"
          values={PLAYERS}
          value={player}
          onChange={setPlayer}
          className="player-filter"
        />
        <FilterGroup
          label="Stages"
          values={STAGES}
          value={stage}
          onChange={setStage}
          className="stage-filter"
        />
        <div className="filter-group zone-filter">
          <label className="section-label" htmlFor="zone">
            Comparison zone
          </label>
          <select
            className="zone-select"
            id="zone"
            aria-label="Comparison zone (demo baselines)"
            value={zoneId}
            onChange={(event) => setZoneId(event.target.value)}
          >
            {ZONES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label} · {item.baselineRecoilDeg}°
              </option>
            ))}
          </select>
        </div>
        <p className="result-count" role="status">
          {status === "ready"
            ? `${filteredReels.length} clips · ${dataMode === "demo" ? "DEMO" : "API"} archive`
            : `${status} · ${dataMode.toUpperCase()} archive`}
        </p>
        <div className="sidebar-footer">
          <span className="mode-label">● {dataMode.toUpperCase()} ARCHIVE</span>
          <p>
            {dataMode === "demo"
              ? "Synthetic footage & telemetry. No verified handcam evidence."
              : "Connected source. Check each clip’s provenance before drawing conclusions."}
          </p>
          <p>
            Scroll to explore.
            <br />
            Tab to reach every control.
          </p>
        </div>
      </aside>
      <main
        className="feed"
        id="reels-feed"
        tabIndex={0}
        aria-label="Vertical telemetry reels"
        aria-busy={status === "loading"}
      >
        {status === "loading" && (
          <div className="empty-state">
            <h2>Loading the archive…</h2>
            <p>Fetching clips and telemetry.</p>
          </div>
        )}
        {status === "error" && (
          <div className="empty-state" role="alert">
            <h2>Archive unavailable</h2>
            <p>{error}</p>
            <button type="button" onClick={retry}>
              Retry loading
            </button>
          </div>
        )}
        {status === "ready" && filteredReels.length === 0 && (
          <div className="empty-state">
            <h2>No clips here yet.</h2>
            <p>Try another player or tournament stage.</p>
            <button type="button" onClick={resetFilters}>
              Reset filters
            </button>
          </div>
        )}
        {status === "ready" &&
          filteredReels.map((reel, index) => (
            <ReelCard
              key={reel._id}
              reel={reel}
              index={index}
              total={filteredReels.length}
              zone={zone}
              canSign={dataMode === 'api'}
            />
          ))}
      </main>
      <ContextPanel />
    </div>
  );
}
