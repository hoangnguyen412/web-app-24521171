import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { resolve } from 'node:path';
import season from '../../apps/web/public/data/season.json' with { type: 'json' };

async function capture(page: Page, name: string) {
  const directory = process.env.HW6_CAPTURE;
  if (directory) await page.screenshot({ path: resolve(directory, name + '.png') });
}

test('demo dashboard, standings, stories, matchday burst and disabled telemetry', async ({ page }) => {
  const failures: string[] = [];
  const external: string[] = [];
  page.on('pageerror', (error) => failures.push(error.message));
  page.on('console', (entry) => { if (['warning', 'error'].includes(entry.type())) failures.push(entry.text()); });
  page.on('request', (request) => { if (!request.url().startsWith('http://127.0.0.1:4186/')) external.push(request.url()); });
  await page.goto('/');
  await expect(page.getByTestId('streak')).toHaveText('3');
  await expect(page.getByTestId('position')).toContainText('7');
  await expect(page.getByTestId('delta')).toContainText('0');
  await capture(page, '01-overview');
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);
  await page.getByRole('link', { name: 'Standings' }).click();
  await capture(page, '02-streak-and-standings');
  await page.getByRole('link', { name: 'Results' }).click();
  await expect(page.getByRole('heading', { name: 'Match history' })).toBeVisible();
  const directory = process.env.HW6_CAPTURE;
  if (directory) await page.locator('#matches').screenshot({ path: resolve(directory, '03-match-history.png') });
  await page.getByRole('link', { name: 'Stories' }).click();
  const next = page.getByRole('button', { name: 'Next story' });
  await next.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'After the whistle' })).toBeVisible();
  await capture(page, '05-fan-stories');
  await page.getByRole('button', { name: 'Simulate matchday update' }).click();
  await expect(page.getByTestId('streak')).toHaveText('0');
  await expect(page.getByTestId('position')).toContainText('6');
  await expect(page.getByTestId('delta')).toContainText('+2');
  await expect(page.getByText('2–0', { exact: true })).toHaveCount(1);
  await page.evaluate(() => window.scrollTo(0, 0));
  await capture(page, '04-streak-reset');
  expect(failures).toEqual([]);
  expect(external).toEqual([]);
});

test('loading, retry and empty data', async ({ page }) => {
  let requests = 0;
  await page.route('**/data/season.json', async (route) => {
    if (++requests === 1) {
      await new Promise((done) => setTimeout(done, 500));
      await route.fulfill({ status: 503, body: 'temporarily unavailable' });
      return;
    }
    await route.fulfill({ json: { ...season, teams: season.teams.filter(({ id }) => id !== 'vale'), matches: [] } });
  });
  await page.goto('/');
  await expect(page.getByText('Loading the demo season…')).toBeVisible();
  await expect(page.getByRole('alert')).toContainText('could not load');
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(page.getByText('No matches have been recorded.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Simulate matchday update' })).toBeDisabled();
});

test('polling updates a match revision without a page reload', async ({ page }) => {
  let served = 0;
  await page.route('**/data/season.json', (route) => route.fulfill({ json: served++ ? {
    ...season, matches: [...season.matches, { ...season.matches.at(-1), revision: 2, goals: 3 }],
  } : season }));
  await page.goto('/');
  await expect(page.getByTestId('streak')).toHaveText('3');
  await expect(page.getByTestId('streak')).toHaveText('0', { timeout: 13000 });
});

test('mobile has no horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByTestId('streak')).toHaveText('3');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await capture(page, '06-mobile');
});

test('a completed draw resets the streak even when a later match is postponed', async ({ page }) => {
  const latest = season.matches.at(-1);
  if (!latest) throw new Error('Missing fixture');
  await page.route('**/data/season.json', (route) => route.fulfill({ json: { ...season, matches: [
    { ...latest, id: 'postponed', status: 'postponed', at: '2026-12-01T15:00:00Z' },
    ...season.matches,
    { ...latest, revision: 2, goals: 1, against: 1 },
  ] } }));
  await page.goto('/');
  await expect(page.getByTestId('streak')).toHaveText('0');
  await expect(page.getByText('postponed', { exact: true })).toBeVisible();
  await expect(page.getByText('1\u20131', { exact: true })).toHaveCount(2);
});
