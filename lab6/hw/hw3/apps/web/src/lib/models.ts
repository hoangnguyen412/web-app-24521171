import { z } from 'zod';

const id = z.string().min(1).max(60);
const score = z.number().int().min(0).max(99);
const fixture = z.object({ id, revision: z.number().int().positive(), at: z.iso.datetime(), opponent: id });
export const matchSchema = z.discriminatedUnion('status', [
  fixture.extend({ status: z.literal('final'), goals: score, against: score }),
  fixture.extend({ status: z.enum(['scheduled', 'live', 'postponed']) }),
]);
const teamSchema = z.object({
  id, name: z.string().min(1).max(80), short: z.string().min(1).max(4),
  points: z.number().int().nonnegative(), gd: z.number().int(),
});
export const club = 'md';
export const seasonSchema = z.object({
  teams: z.array(teamSchema).min(2).max(30),
  matches: z.array(matchSchema).max(1000),
}).refine(({ teams, matches }) => {
  const known = new Set(teams.map(({ id }) => id));
  return known.size === teams.length && known.has(club)
    && matches.every(({ opponent }) => opponent !== club && known.has(opponent));
}, 'Invalid club or opponent in season feed.');

export type Match = z.infer<typeof matchSchema>;
export type Season = z.infer<typeof seasonSchema>;
export type Team = z.infer<typeof teamSchema>;
export type FinalMatch = Extract<Match, { status: 'final' }>;
