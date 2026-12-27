import { describe, expect, it } from 'vitest';
import raw from '../../apps/web/public/data/season.json';
import { matchdayBatch, reconcileSeason } from '../../apps/web/src/lib/feed';
import { matchSchema, seasonSchema } from '../../apps/web/src/lib/models';
import { relegation, standings } from '../../apps/web/src/lib/standings';
import { losingStreak, mergeMatches } from '../../apps/web/src/lib/streak';

const season = seasonSchema.parse(raw);
const loss = (id: string, order: number) => matchSchema.parse({ id, revision: 2,
  at: new Date(Date.UTC(2026, 0, order)).toISOString(), opponent: 'vale', status: 'final', goals: 0, against: 1 });

describe('losing streak', () => {
  it('handles no results and one defeat', () => {
    expect(losingStreak([])).toBe(0);
    expect(losingStreak([loss('one', 1)])).toBe(1);
  });
  it('counts consecutive defeats in chronological order and deduplicates by ID', () => {
    const matches = [loss('two', 2), loss('one', 1), loss('two', 2)];
    expect(losingStreak(matches)).toBe(2);
    expect(mergeMatches([], matches)).toHaveLength(2);
  });
  it.each([0, 2])('resets after a draw or win (%s goals)', (goals) => {
    const result = matchSchema.parse({ ...loss('last', 3), goals, against: goals === 0 ? 0 : 1 });
    expect(losingStreak([result, loss('one', 1), loss('two', 2)])).toBe(0);
    expect(losingStreak([result, loss('newest', 4), loss('two', 2)])).toBe(1);
  });
  it.each(['postponed', 'scheduled', 'live'])('ignores later %s results and stale revisions', (status) => {
    const unfinished = matchSchema.parse({ ...loss('two', 2), status });
    const stale = matchSchema.parse({ ...loss('one', 1), revision: 1, status });
    expect(losingStreak([loss('one', 1), unfinished, stale])).toBe(1);
  });
  it('lets a newer correction replace a finished result', () => {
    const correction = matchSchema.parse({ ...loss('one', 1), revision: 3, status: 'postponed' });
    expect(losingStreak([correction, loss('one', 1)])).toBe(0);
  });
});

describe('second-bottom reference', () => {
  const peers = [{ id: 'low', name: 'Lower', short: 'LO', points: 8, gd: 0 },
    { id: 'high', name: 'Higher', short: 'HI', points: 20, gd: 0 }];
  it.each([[6, 'below', -2], [10, 'second-bottom', 0], [22, 'above', 2]])(
    'calculates the signed delta for %s club points', (points, zone, pointsDelta) => {
      expect(relegation(standings([...peers, { id: 'md', name: 'Man Dan', short: 'MD', points, gd: 0 }], [])))
        .toMatchObject({ zone, pointsDelta });
    });
  it('reports position separately from a tied points delta', () => {
    const team = { id: 'md', name: 'Man Dan', short: 'MD', points: 20, gd: 3 };
    expect(relegation(standings([...peers, team], []))).toMatchObject({ zone: 'above', pointsDelta: 0 });
    expect(relegation([])).toBeNull();
  });
  it('adds the matchday batch once and updates both teams consistently', () => {
    const baseline = standings(season.teams, season.matches);
    const next = mergeMatches(season.matches, matchdayBatch());
    const table = standings(season.teams, next);
    expect(next).toHaveLength(season.matches.length + 1);
    expect(losingStreak(next)).toBe(0);
    expect(relegation(baseline)).toMatchObject({ position: 7, zone: 'second-bottom', pointsDelta: 0 });
    expect(relegation(table)).toMatchObject({ position: 6, zone: 'above', pointsDelta: 2 });
    expect(table.find(({ id }) => id === 'vale')?.gd).toBe(-13);
  });
  it('rejects unknown opponents and malformed scores', () => {
    expect(seasonSchema.safeParse({ ...season, matches: [{ ...loss('one', 1), opponent: 'missing' }] }).success).toBe(false);
    expect(matchSchema.safeParse({ ...loss('one', 1), goals: -1 }).success).toBe(false);
  });
});

it('drops cached fixtures for teams that are no longer in the incoming roster', () => {
  const teams = season.teams.filter(({ id }) => id !== 'harbor');
  const next = reconcileSeason(season, { teams, matches: [] });
  expect(next.matches.every(({ opponent }) => opponent !== 'harbor')).toBe(true);
  expect(next.matches).toHaveLength(season.matches.length - 1);
});
