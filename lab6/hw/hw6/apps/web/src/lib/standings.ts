import { club, type Match, type Team } from './models';
import { completed, outcome } from './streak';

export function standings(teams: Team[], matches: Match[]) {
  const table = new Map(teams.map((team) => [team.id, { ...team }]));
  const home = table.get(club);
  if (home) for (const match of completed(matches)) {
    const opponent = table.get(match.opponent);
    if (!opponent) continue;
    const result = outcome(match);
    home.points += result === 'W' ? 3 : result === 'D' ? 1 : 0;
    opponent.points += result === 'L' ? 3 : result === 'D' ? 1 : 0;
    home.gd += match.goals - match.against;
    opponent.gd += match.against - match.goals;
  }
  return [...table.values()].sort((a, b) => b.points - a.points || b.gd - a.gd || a.id.localeCompare(b.id))
    .map((team, i) => ({ ...team, position: i + 1 }));
}

export function relegation(table: ReturnType<typeof standings>) {
  const target = table.at(-2);
  const team = table.find(({ id }) => id === club);
  if (!target || !team) return null;
  const zone = team.position === target.position ? 'second-bottom' :
    team.position > target.position ? 'below' : 'above';
  return { position: team.position, target, pointsDelta: team.points - target.points, zone };
}
