export const channelIds = ['nasa', 'esports-tribunal', 'notNasa']

export const messagesByChannel = {
  nasa: [
    {
      id: 'nasa-001',
      channelId: 'nasa',
      author: 'Mission Control',
      text: 'The next telemetry update is ready for review.',
    },
    {
      id: 'nasa-002',
      channelId: 'nasa',
      author: 'Flight Team',
      text: 'All systems are reporting nominal status.',
    },
  ],
  'esports-tribunal': [
    {
      id: 'tribunal-001',
      channelId: 'esports-tribunal',
      author: 'Moderator',
      text: 'The match review is now open.',
    },
    {
      id: 'tribunal-002',
      channelId: 'esports-tribunal',
      author: 'Analyst',
      text: 'Please include the round number with each report.',
    },
  ],
  notNasa: [
    {
      id: 'not-nasa-001',
      channelId: 'notNasa',
      author: 'Channel Guide',
      text: 'This is the general science discussion channel.',
    },
    {
      id: 'not-nasa-002',
      channelId: 'notNasa',
      author: 'Curious Reader',
      text: 'Share a recent discovery that caught your attention.',
    },
  ],
}
