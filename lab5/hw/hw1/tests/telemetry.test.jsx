import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { RecoilTelemetryHud } from "../src/components/RecoilTelemetryHud.jsx";
import { calcZoneDelta } from "../src/lib/telemetry.js";

describe("Slide 30 HUD", () => {
  it.each([
    [60, "NOMINAL"],
    [61, "NOMINAL"],
    [59.4, "NOMINAL"],
    [59.399, "MARGINAL"],
    [59.1, "MARGINAL"],
    [55, "MARGINAL"],
    [54.99, "DESYNC"],
    [0, "DESYNC"],
  ])("classifies %s fps as %s", (fps, badge) => {
    render(
      <RecoilTelemetryHud
        telemetry={{ fps, verticalRecoilDeg: 14.2, syncOffsetMs: -8 }}
        zone={{ label: "Demo Asia", baselineRecoilDeg: 12 }}
      />,
    );
    expect(screen.getByText(badge)).toBeVisible();
    expect(screen.getByText("14.2°")).toBeVisible();
    expect(screen.getByText("-8 ms")).toBeVisible();
    expect(screen.getByText("+2.2°")).toBeVisible();
  });
  it("updates variance when zone or telemetry changes", () => {
    const { rerender } = render(
      <RecoilTelemetryHud
        telemetry={{ fps: 60, verticalRecoilDeg: 14, syncOffsetMs: 0 }}
        zone={{ label: "A", baselineRecoilDeg: 12 }}
      />,
    );
    expect(screen.getByText("+2.0°")).toBeVisible();
    rerender(
      <RecoilTelemetryHud
        telemetry={{ fps: 60, verticalRecoilDeg: 14, syncOffsetMs: 0 }}
        zone={{ label: "B", baselineRecoilDeg: 15 }}
      />,
    );
    expect(screen.getByText("-1.0°")).toBeVisible();
  });
  it("uses signed degrees and rejects an invalid baseline", () => {
    expect(calcZoneDelta(14.2, { baselineRecoilDeg: 12 })).toBeCloseTo(2.2);
    expect(() => calcZoneDelta(12, {})).toThrow();
  });
});
