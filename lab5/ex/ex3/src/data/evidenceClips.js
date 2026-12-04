// Demo evidence index for the WebMCP read-only tool. Replace with a protected API
// query when a production evidence service is available.
export const evidenceClips = [
  { _id: 'clip-himass-01', player: 'Himass', title: 'Handcam: opening rotation', map: 'Erangel', round: 1, fps: { average: 118, minimum: 101, droppedFrames: 2 }, source: 'handcam' },
  { _id: 'clip-himass-02', player: 'Himass', title: 'FPS telemetry: mid-game engagement', map: 'Miramar', round: 2, fps: { average: 116, minimum: 94, droppedFrames: 5 }, source: 'telemetry' },
  { _id: 'clip-tanvuu-01', player: 'TanVuu', title: 'Handcam: compound hold', map: 'Erangel', round: 3, fps: { average: 120, minimum: 108, droppedFrames: 0 }, source: 'handcam' },
  { _id: 'clip-tanvuu-02', player: 'TanVuu', title: 'FPS telemetry: final circle', map: 'Taego', round: 4, fps: { average: 113, minimum: 87, droppedFrames: 8 }, source: 'telemetry' },
]

export function queryEvidenceClips(clips, player) {
  const query = String(player || '').trim().toLocaleLowerCase()
  if (!query) return []
  return clips.filter((clip) => clip.player.toLocaleLowerCase().includes(query))
}
