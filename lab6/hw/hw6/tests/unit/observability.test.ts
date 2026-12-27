import { beforeEach, expect, it, vi } from 'vitest';
import * as Sentry from '@sentry/react';
import { initObservability, traceSampleRate } from '../../apps/web/src/lib/observability';

vi.mock('@sentry/react', () => ({ init: vi.fn(), browserTracingIntegration: vi.fn(() => ({ name: 'BrowserTracing' })) }));
beforeEach(() => vi.clearAllMocks());

it('keeps monitoring off with missing or invalid DSN', () => {
  for (const dsn of [undefined, '   ', 'invalid', 'http://a@localhost/1']) {
    expect(initObservability(dsn, 'http://127.0.0.1:4186')).toBe(false);
  }
  expect(Sentry.init).not.toHaveBeenCalled();
});
it('enables automatic vitals and restricts propagation to the actual feed path', () => {
  const origin = 'http://127.0.0.1:4186';
  expect(initObservability('https://fixture@monitor.invalid/7', origin)).toBe(true);
  expect(Sentry.browserTracingIntegration).toHaveBeenCalledOnce();
  const targets = vi.mocked(Sentry.init).mock.calls[0]?.[0].tracePropagationTargets;
  expect(targets?.some((test) => test instanceof RegExp && test.test(origin + '/data/season.json'))).toBe(true);
  expect(targets?.some((test) => test instanceof RegExp && test.test('https://unrelated.invalid/data/season.json'))).toBe(false);
});

it('uses the slide sample rate in development and allows an explicit production override', () => {
  expect(traceSampleRate(undefined, false)).toBe(1);
  expect(traceSampleRate(undefined, true)).toBe(0.2);
  expect(traceSampleRate('0', true)).toBe(0);
  expect(traceSampleRate('0.35', true)).toBe(0.35);
  expect(traceSampleRate('invalid', false)).toBe(1);
  expect(traceSampleRate('2', true)).toBe(0.2);
});

it('matches only the actual feed under a deployed homework subpath', () => {
  const base = 'https://public.invalid/hw6/';
  expect(initObservability('https://fixture@monitor.invalid/7', base)).toBe(true);
  const targets = vi.mocked(Sentry.init).mock.calls[0]?.[0].tracePropagationTargets;
  expect(targets?.some((test) => test instanceof RegExp && test.test(base + 'data/season.json'))).toBe(true);
  expect(targets?.some((test) => test instanceof RegExp && test.test('https://public.invalid/data/season.json'))).toBe(false);
});
