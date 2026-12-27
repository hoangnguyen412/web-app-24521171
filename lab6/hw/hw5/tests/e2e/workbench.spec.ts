import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { resolve } from 'node:path';

const origin = 'http://127.0.0.1:4315';
const evidence = process.env.HW5_CAPTURE;
async function capture(page: Page, name: string) {
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);
  if (evidence) await page.screenshot({ path: resolve(evidence, name + '.png') });
}

test('loopback dashboard rejects foreign origins and missing approval headers', async ({ request }) => {
  expect((await request.get('/api/state', { headers: { Origin: 'https://outside.example' } })).status()).toBe(403);
  expect((await request.get('/api/state', { headers: { Host: 'outside.example' } })).status()).toBe(403);
  expect((await request.post('/api/review', { data: { decision: 'approve' } })).status()).toBe(403);
  const setup = await request.get('/api/state');
  const { csrf } = await setup.json();
  const response = await request.post('/api/audit', {
    headers: { Origin: origin, 'X-HW5-Form': csrf },
    data: { url: 'http://127.0.0.1:4315/another-route' },
  });
  expect(response.status()).toBe(422);
  expect(await response.json()).toMatchObject({ error: expect.stringMatching(/operator-approved/) });
});

test('dashboard calls real MCP tools, pauses for review, and audits the applied fixture', async ({ page, request }) => {
  const runtime: string[] = [];
  page.on('pageerror', (error) => runtime.push(error.message));
  const baseline = await (await request.get('/fixture')).text();
  expect(baseline).toContain('<h3 id="form-heading">');
  await page.goto('/');
  await expect(page.getByText('MCP connected', { exact: true })).toBeVisible();
  await capture(page, '01-dashboard');
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);
  const registry = page.getByRole('region', { name: 'MCP tool registry' });
  await expect(registry.getByText('Read only ? autonomous')).toHaveCount(2);
  await expect(registry.getByText('Write ? human approval')).toBeVisible();
  if (evidence) await registry.screenshot({ path: resolve(evidence, '01b-tool-permissions.png') });

  await page.getByRole('button', { name: 'Secret scan', exact: true }).click();
  await page.getByRole('button', { name: 'Run scan' }).click();
  await expect(page.getByText('[REDACTED]', { exact: true })).toHaveCount(4);
  await expect(page.getByText('TRAINING_ONLY_', { exact: false })).toHaveCount(0);
  await capture(page, '02-secrets-redacted');

  await page.getByRole('button', { name: 'Route audit', exact: true }).click();
  await page.getByRole('button', { name: 'Run audit' }).click();
  await expect(page.getByText('3 rules flagged')).toBeVisible({ timeout: 35_000 });
  for (const rule of ['heading-order', 'label', 'button-name']) await expect(page.getByText(rule, { exact: true })).toBeVisible();
  await expect(page.getByText(/[1-9][0-9]* snapshot entries/)).toBeVisible();
  expect(await (await request.get('/fixture')).text()).toBe(baseline);
  await capture(page, '03-wcag-audit');

  await page.getByRole('button', { name: 'QA agent', exact: true }).click();
  await page.getByRole('button', { name: 'Run QA agent' }).click();
  await expect(page.getByText('Paused for developer review.')).toBeVisible({ timeout: 42_000 });
  await expect(page.getByText('Scripted local demo · 3 / 15 steps')).toBeVisible();
  await capture(page, '04-agent-steps');
  await page.getByRole('button', { name: 'View patch' }).click();
  await expect(page.getByLabel('Proposed source changes')).toContainText('aria-label="Email address"');
  await capture(page, '05-unified-diff');
  expect(await (await request.get('/fixture')).text()).toBe(baseline);

  await page.getByRole('button', { name: 'Review decision' }).click();
  const dialog = page.getByRole('dialog', { name: 'Approve this patch?' });
  await expect(dialog.getByRole('button', { name: 'Reject patch' })).toBeFocused();
  await capture(page, '06-approval-dialog');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Review decision' })).toBeFocused();
  await page.getByRole('button', { name: 'Review decision' }).click();
  await dialog.getByRole('button', { name: 'Reject patch' }).click();
  await expect(page.getByText('Patch rejected. No changes were written.')).toBeVisible();
  await capture(page, '07-rejected');
  expect(await (await request.get('/fixture')).text()).toBe(baseline);

  await page.getByRole('button', { name: 'Route audit', exact: true }).click();
  await page.getByRole('button', { name: 'Preview patch' }).click();
  await page.getByRole('button', { name: 'Review decision' }).click();
  await dialog.getByRole('button', { name: 'Approve and apply' }).click();
  await expect(page.getByText('Patch applied to the workspace.')).toBeVisible();
  await capture(page, '08-applied');
  expect(await (await request.get('/fixture')).text()).toContain('<h2 id="form-heading">');
  await expect(page.getByText('Awaiting re-audit')).toBeVisible();
  await page.getByRole('button', { name: 'Re-audit route' }).click();
  await expect(page.getByText('3 rules flagged')).toBeVisible();
  await expect(page.getByText('0 rules flagged')).toBeVisible({ timeout: 35_000 });
  await capture(page, '09-verification');
  expect(runtime).toEqual([]);
});

test('mobile shell fits the viewport and keyboard users can skip to content', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'QA Dashboard' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
});
