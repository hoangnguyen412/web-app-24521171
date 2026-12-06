export const ZONES = [
  { id: "asia", label: "Demo Asia", baselineRecoilDeg: 12 },
  { id: "europe", label: "Demo Europe", baselineRecoilDeg: 13.5 },
];

// Demo definition: signed angle difference from a selected regional baseline.
export function calcZoneDelta(verticalRecoilDeg, zone) {
  if (
    !Number.isFinite(verticalRecoilDeg) ||
    !Number.isFinite(zone?.baselineRecoilDeg)
  ) {
    throw new TypeError("Recoil and zone baseline must be finite degrees");
  }
  return verticalRecoilDeg - zone.baselineRecoilDeg;
}
