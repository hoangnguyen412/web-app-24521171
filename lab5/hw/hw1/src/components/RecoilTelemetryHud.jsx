import { useMemo } from "react";
import { calcZoneDelta } from "../lib/telemetry.js";

export function RecoilTelemetryHud({ telemetry, zone }) {
  const { fps, verticalRecoilDeg, syncOffsetMs } = telemetry;
  const regionalVariance = useMemo(() => {
    return calcZoneDelta(verticalRecoilDeg, zone);
  }, [verticalRecoilDeg, zone]);
  const badgeState =
    fps >= 59.4 ? "NOMINAL" : fps >= 55 ? "MARGINAL" : "DESYNC";

  return (
    <section
      className="hud-overlay-canvas"
      aria-label={
        telemetry.isDemo === false
          ? "Source recoil telemetry"
          : "Demo recoil telemetry"
      }
    >
      <div className="hud-heading">
        <span>
          TELEMETRY /{" "}
          {telemetry.isDemo === false ? "SOURCE METADATA" : "DEMO VALUES"}
        </span>
        <span className={`badge ${badgeState.toLowerCase()}`}>
          {badgeState}
        </span>
      </div>
      <dl className="metrics">
        <div>
          <dt>fps</dt>
          <dd>{fps.toFixed(1)}</dd>
        </div>
        <div>
          <dt>verticalRecoilDeg</dt>
          <dd>{verticalRecoilDeg.toFixed(1)}°</dd>
        </div>
        <div>
          <dt>syncOffsetMs</dt>
          <dd>{syncOffsetMs} ms</dd>
        </div>
      </dl>
      <p className="variance">
        <span>Regional variance · {zone.label}</span>
        <strong>
          {regionalVariance >= 0 ? "+" : ""}
          {regionalVariance.toFixed(1)}°
        </strong>
      </p>
    </section>
  );
}
