import { beforeEach, expect, it, vi } from 'vitest';
import * as Sentry from '@sentry/react';
import { initObservability } from '../../apps/web/src/lib/observability';

vi.mock('@sentry/react', () => ({ init: vi.fn(), browserTracingIntegration: vi.fn(() => ({ name: 'BrowserTracing' })) }));
beforeEach(() => vi.clearAllMocks());

it('keeps monitoring off with missing or invalid DSN', () => {
  for (const dsn of [undefined, '   ', 'invalid', 'http://a@localhost/1']) {
    expect(initObservability(dsn, 'http://127.0.0.1:4183')).toBe(false);
  }
  expect(Sentry.init).not.toHaveBeenCalled();
});
it('enables automatic vitals and restricts propagation to the actual feed path', () => {
  const origin = 'http://127.0.0.1:4183';
  expect(initObservability('https://fixture@monitor.invalid/7', origin)).toBe(true);
  expect(Sentry.browserTracingIntegration).toHaveBeenCalledOnce();
  const targets = vi.mocked(Sentry.init).mock.calls[0]?.[0].tracePropagationTargets;
  expect(targets?.some((test) => test instanceof RegExp && test.test(origin + '/data/season.json'))).toBe(true);
  expect(targets?.some((test) => test instanceof RegExp && test.test('https://unrelated.invalid/data/season.json'))).toBe(false);
});
