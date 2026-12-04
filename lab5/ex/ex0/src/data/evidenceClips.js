const clips = [
  ['himass-001', 'Himass', 'Final circle · Miramar', 'Positioning and rotation evidence from the final circle.', 'MIRAMAR', 'ROUND 05'],
  ['tanvuu-001', 'TanVuu', 'Clean entry · Erangel', 'A frame by frame review of the opening engagement.', 'ERANGEL', 'ROUND 02'],
  ['himass-002', 'Himass', 'Compound hold · Taego', 'Team spacing and defensive utility in a late game hold.', 'TAEGO', 'ROUND 04'],
  ['tanvuu-002', 'TanVuu', 'North ridge · Miramar', 'Route context and sightlines recorded from observer POV.', 'MIRAMAR', 'ROUND 03'],
  ['himass-003', 'Himass', 'Bridge approach · Erangel', 'Vehicle approach and cover choices before contact.', 'ERANGEL', 'ROUND 06'],
  ['tanvuu-003', 'TanVuu', 'Blue zone rotate · Taego', 'A rotation timeline for review with the community.', 'TAEGO', 'ROUND 01'],
  ['himass-004', 'Himass', 'Warehouse retake · Rondo', 'Team coordination during a contested structure retake.', 'RONDO', 'ROUND 07'],
  ['tanvuu-004', 'TanVuu', 'South coast · Erangel', 'Wide angle map context for the late circle decision.', 'ERANGEL', 'ROUND 05'],
  ['himass-005', 'Himass', 'Smoke crossing · Miramar', 'Utility timing and crossing choices in open terrain.', 'MIRAMAR', 'ROUND 02'],
  ['tanvuu-005', 'TanVuu', 'Hilltop defense · Taego', 'An observer cut showing the full defensive setup.', 'TAEGO', 'ROUND 08'],
  ['himass-006', 'Himass', 'Squad regroup · Rondo', 'A short sequence documenting the regroup and reset.', 'RONDO', 'ROUND 03'],
  ['tanvuu-006', 'TanVuu', 'Final rotation · Miramar', 'A community archive entry for tactical discussion.', 'MIRAMAR', 'ROUND 06'],
]

export const evidenceClips = clips.map((clip, index) => ({
  _id: clip[0], player: clip[1], title: clip[2], description: clip[3], map: clip[4], round: clip[5],
  accent: index % 2 === 0 ? 'cyan' : 'violet',
}))
