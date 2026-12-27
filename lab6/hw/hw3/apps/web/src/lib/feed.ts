import { matchSchema, seasonSchema, type Match } from './models';

export const feedPath = import.meta.env.BASE_URL + 'data/season.json';
export async function fetchSeason(signal: AbortSignal) {
  const response = await fetch(feedPath, { signal, cache: 'no-store' });
  if (!response.ok) throw new Error('Feed unavailable.');
  return seasonSchema.parse(await response.json());
}

export function demoWin() {
  return matchSchema.parse({ id: 'demo-final', revision: 2, at: '2026-11-26T15:00:00Z',
    opponent: 'vale', status: 'final', goals: 2, against: 0 });
}

export function matchdayBatch(): Match[] {
  const result = demoWin();
  const stale = matchSchema.parse({ ...result, revision: 1, status: 'live' });
  return Array.from({ length: 64 }, (_, i) => i % 2 ? stale : result);
}
