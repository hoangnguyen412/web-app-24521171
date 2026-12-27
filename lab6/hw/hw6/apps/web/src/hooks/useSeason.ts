import { useEffect, useState } from 'react';
import { demoOpponent, fetchSeason, matchdayBatch, reconcileSeason } from '../lib/feed';
import type { Season } from '../lib/models';
import { mergeMatches } from '../lib/streak';

export function useSeason() {
  const [season, setSeason] = useState<Season | null>(null);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [simulated, setSimulated] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    async function refresh() {
      try {
        const next = await fetchSeason(controller.signal);
        if (!controller.signal.aborted) {
          setSeason((previous) => reconcileSeason(previous, next));
          setError('');
        }
      } catch {
        if (!controller.signal.aborted) setError('The demo feed could not load. Try again.');
      } finally {
        if (!controller.signal.aborted) timer = setTimeout(() => void refresh(), 8000);
      }
    }
    void refresh();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [retry]);
  const canSimulate = Boolean(season?.teams.some(({ id }) => id === demoOpponent));
  function simulate() {
    if (!canSimulate) return;
    setSeason((previous) => previous && { ...previous, matches: mergeMatches(previous.matches, matchdayBatch()) });
    setSimulated(true);
  }
  return { season, error, canSimulate, simulated, simulate, retry: () => setRetry((value) => value + 1) };
}
