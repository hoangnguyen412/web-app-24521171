import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

type Metric = 'LCP' | 'INP' | 'CLS';
type Vital = { name: Metric; value: number };
const require = createRequire(import.meta.url);

test('measures browser Web Vitals during the demo matchday burst', async ({ page }) => {
  const values: Partial<Record<Metric, number>> = {};
  await page.exposeBinding('hw6Metric', (_source, vital: Vital) => { values[vital.name] = vital.value; });
  const library = await readFile(join(dirname(require.resolve('web-vitals')), 'web-vitals.iife.js'), 'utf8');
  await page.addInitScript({ content: library + '\n' + [
    'const report = ({name, value}) => window.hw6Metric({name, value});',
    'webVitals.onLCP(report, {reportAllChanges:true});',
    'webVitals.onINP(report, {reportAllChanges:true,durationThreshold:16});',
    'webVitals.onCLS(report, {reportAllChanges:true});',
  ].join('\n') });
  await page.goto('/');
  await expect(page.getByTestId('streak')).toHaveText('3');
  await expect.poll(() => values.LCP, { timeout:10_000 }).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Simulate matchday update' }).click();
  await expect(page.getByTestId('streak')).toHaveText('0');
  await expect(page.getByTestId('delta')).toContainText('+2');
  await page.getByRole('button', { name: 'Next story' }).click();
  await expect.poll(() => [values.LCP, values.INP, values.CLS].every(Number.isFinite),
    { timeout: 10_000 }).toBe(true);
  console.log('Local matchday Web Vitals', { LCP_ms: values.LCP, INP_ms: values.INP, CLS: values.CLS });
});
