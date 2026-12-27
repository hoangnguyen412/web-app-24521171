import * as Sentry from '@sentry/react';
import { feedPath } from './feed';

export function traceSampleRate(config: string | undefined, production: boolean) {
  const value = config?.trim() ? Number(config) : NaN;
  return Number.isFinite(value) && value >= 0 && value <= 1 ? value : production ? 0.2 : 1;
}

export function initObservability(dsn: string | undefined, origin: string, sampleRate = 1) {
  if (!dsn?.trim()) return false;
  try {
    const url = new URL(dsn.trim());
    if (url.protocol !== 'https:' || !url.username || url.password || !/\/\d+$/.test(url.pathname)) return false;
    const endpoint = new URL(feedPath, origin).href.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    Sentry.init({
      dsn: dsn.trim(), integrations: [Sentry.browserTracingIntegration()],
      tracePropagationTargets: [new RegExp('^' + endpoint + '$')],
      tracesSampleRate: sampleRate, sendDefaultPii: false,
    });
    return true;
  } catch { return false; }
}
