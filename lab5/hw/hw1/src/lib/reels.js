export const PLAYERS = ["all", "Himass", "TanVuu"];
export const STAGES = ["all", "Group stage", "Finals"];

export function filterReels(reels, player, stage) {
  return reels.filter(
    (reel) =>
      (player === "all" || reel.player === player) &&
      (stage === "all" || reel.stage === stage),
  );
}

function nonempty(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function validMediaUrl(value) {
  if (!nonempty(value)) return false;
  try {
    const url = new URL(value, window.location.origin);
    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
}

export function validateReels(payload) {
  if (!Array.isArray(payload)) throw new TypeError("Expected a reels array");
  const ids = new Set();
  for (const reel of payload) {
    if (
      !reel ||
      !nonempty(reel._id) ||
      ids.has(reel._id) ||
      !nonempty(reel.title) ||
      !PLAYERS.slice(1).includes(reel.player) ||
      !STAGES.slice(1).includes(reel.stage) ||
      !validMediaUrl(reel.videoSrc) ||
      !Number.isFinite(reel.sourceFps) ||
      reel.sourceFps <= 0 ||
      !["demo", "verified"].includes(reel.provenance?.kind) ||
      !nonempty(reel.provenance.video) ||
      !nonempty(reel.provenance.telemetry) ||
      !Number.isFinite(reel.telemetry?.fps) ||
      reel.telemetry.fps < 0 ||
      !Number.isFinite(reel.telemetry?.verticalRecoilDeg) ||
      !Number.isFinite(reel.telemetry?.syncOffsetMs)
    ) {
      throw new TypeError(
        "Invalid reel: expected unique _id, player/stage, media, provenance and finite telemetry",
      );
    }
    ids.add(reel._id);
  }
  return payload;
}
