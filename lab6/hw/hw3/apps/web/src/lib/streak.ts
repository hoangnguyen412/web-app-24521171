import type { FinalMatch, Match } from './models';

export function mergeMatches(current: Match[], updates: Match[]) {
  const records = new Map<string, Match>();
  for (const match of [...current, ...updates]) {
    const known = records.get(match.id);
    if (!known || match.revision > known.revision) records.set(match.id, match);
  }
  return [...records.values()].sort((a, b) => Date.parse(b.at) - Date.parse(a.at) || b.id.localeCompare(a.id));
}

export function outcome(match: FinalMatch) {
  return match.goals === match.against ? 'D' : match.goals > match.against ? 'W' : 'L';
}

export function completed(matches: Match[]) {
  return mergeMatches([], matches).filter((match) => match.status === 'final');
}

export function losingStreak(matches: Match[]) {
  let count = 0;
  for (const match of completed(matches)) {
    if (outcome(match) !== 'L') break;
    count++;
  }
  return count;
}
