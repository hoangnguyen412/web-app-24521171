import * as Sentry from '@sentry/react';
import { feedPath } from './feed';

export function initObservability(dsn: string | undefined, origin: string) {
  if (!dsn?.trim()) return false;
  try {
    const url = new URL(dsn.trim());
    if (url.protocol !== 'https:' || !url.username || url.password || !/\/\d+$/.test(url.pathname)) return false;
    const endpoint = new URL(feedPath, origin).href.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    Sentry.init({
      dsn: dsn.trim(), integrations: [Sentry.browserTracingIntegration()],
      tracePropagationTargets: [/^\/data\/season\.json$/, new RegExp('^' + endpoint + '$')],
      tracesSampleRate: 0.2, sendDefaultPii: false,
    });
    return true;
  } catch { return false; }
}
