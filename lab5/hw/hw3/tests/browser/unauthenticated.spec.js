import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
test('unconfigured Firebase shows protected login and no chat leak', async ({ page }) => {
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Stay in the conversation/i })).toBeVisible();
  await expect(page.getByRole('alert')).toContainText('Firebase is not configured');
  await expect(page.getByRole('button', { name: /Continue with Google/ })).toBeDisabled();
  await expect(page.getByRole('textbox', { name: 'Message' })).toHaveCount(0);
  expect(errors).toEqual([]);
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(axe.violations).toEqual([]);
});
test('600px container query switches drawer layout in Chromium', async ({ page }) => {
  await page.goto('/tests/browser/workspace.html');
  const workspace = page.locator('.chat-workspace-container');
  await workspace.evaluate(element => element.style.width = '600px');
  await expect(page.locator('.drawer-toggle')).toBeVisible();
  await expect(page.locator('.chat-drawer')).toBeHidden();
  await workspace.evaluate(element => element.style.width = '601px');
  await expect(page.locator('.chat-drawer')).toBeVisible();
});
