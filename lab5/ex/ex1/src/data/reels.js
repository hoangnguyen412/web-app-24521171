const sample = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4'

export const seedReels = [
  { _id: 'reel-himass-01', player: 'Himass', title: 'Last circle, calm comms.', caption: 'Reading the ridge before the zone closes.', map: 'MIRAMAR', round: 'ROUND 05', tint: 'sand', video: sample },
  { _id: 'reel-tanvuu-01', player: 'TanVuu', title: 'Hold the angle.', caption: 'A short observer cut for community review.', map: 'ERANGEL', round: 'ROUND 02', tint: 'blue', video: sample },
  { _id: 'reel-himass-02', player: 'Himass', title: 'One clean rotation.', caption: 'Route context matters as much as the final fight.', map: 'TAEGO', round: 'ROUND 04', tint: 'violet', video: sample },
  { _id: 'reel-tanvuu-02', player: 'TanVuu', title: 'Wait for the window.', caption: 'Timing and spacing in a late-game setup.', map: 'RONDO', round: 'ROUND 06', tint: 'green', video: sample },
]

export const reels = seedReels
export const seedRecords = seedReels.map(({ _id, ...reel }) => reel)
