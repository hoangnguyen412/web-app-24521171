import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { resolve } from 'node:path';

const reportDirectory = process.env.HW4_CAPTURE;
const image = resolve('apps/web/src/assets/waterfront.webp');
const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function capture(page: Page, name: string) {
  if (reportDirectory) await page.screenshot({ path: resolve(reportDirectory, name + '.png') });
}

async function audit(page: Page) {
  const result = await new AxeBuilder({ page }).withTags(tags).analyze();
  expect(result.violations.map(({ id, nodes }) => ({ id, nodes: nodes.map(({ target }) => target) }))).toEqual([]);
}

async function signIn(page: Page) {
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.getByLabel('Email address').fill('student@example.test');
  await page.getByLabel('Password').fill('demo-passphrase');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
}

test('desktop feed, sign in and registration, keyboard stories, and review toggle', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (entry) => {
    if (['error', 'warning'].includes(entry.type())) errors.push(entry.text());
  });
  await page.goto('/');
  await expect(page.getByRole('article')).toHaveCount(5);
  await capture(page, '01-newsfeed');
  await audit(page);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  const firstStory = page.getByRole('button', { name: /^Open story by Archive studio/ });
  await firstStory.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog', { name: 'Photo story' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(firstStory).toBeFocused();
  await page.getByRole('button', { name: 'Next stories' }).click();
  await expect(page.getByRole('button', { name: /^Open story by Sample collection/ })).toBeVisible();
  await page.getByRole('button', { name: 'Previous stories' }).click();

  const card = page.getByRole('article').first();
  const review = card.getByRole('button', { name: /^(Verify Evidence|Evidence Verified)$/ });
  await review.focus();
  await page.keyboard.press('Space');
  await expect(review).toHaveAttribute('aria-pressed', 'true');
  await card.scrollIntoViewIfNeeded();
  await page.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur());
  await expect(review).toHaveAccessibleName('Evidence Verified');
  await capture(page, '06-verified');
  await review.focus();
  await page.keyboard.press('Space');
  await expect(review).toHaveAttribute('aria-pressed', 'false');

  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByLabel('Email address')).toBeFocused();
  await audit(page);
  await page.getByRole('button', { name: 'Create an account' }).click();
  await expect(page.getByRole('heading', { name: 'Create an account' })).toBeVisible();
  await audit(page);
  await page.getByRole('button', { name: 'Create account', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('valid email');
  await page.getByLabel('Email address').fill('student@example.test');
  await page.getByLabel('Password').fill('demo-passphrase');
  await page.getByRole('button', { name: 'Create account', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('heading', { name: 'Community archive' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('upload validates files, shows progress, publishes one post and rolls back a failure', async ({ page }) => {
  await page.goto('/');
  await signIn(page);
  await page.getByRole('button', { name: 'New post' }).first().click();
  const dialog = page.getByRole('dialog', { name: 'Publish a photo' });
  await expect(dialog).toBeVisible();
  await capture(page, '02-upload-modal');
  await audit(page);
  await dialog.locator('input[type=file]').setInputFiles({
    name: 'invalid.txt', mimeType: 'text/plain', buffer: Buffer.from('text'),
  });
  await expect(dialog.getByRole('alert')).toContainText('Choose a JPG');
  await dialog.locator('input[type=file]').setInputFiles(image);
  await expect(dialog.getByAltText('Selected image preview')).toBeVisible();
  await capture(page, '03-preview');
  await dialog.getByLabel('Caption').fill('Sample waterfront upload for HW4.');
  await dialog.getByRole('button', { name: 'Publish photo' }).click();
  await expect(dialog.getByRole('progressbar')).toBeVisible();
  await expect(dialog.getByRole('progressbar')).toHaveAttribute('value', /^[1-9][0-9]$/);
  await capture(page, '04-upload-progress');
  await expect(dialog).toHaveCount(0);
  const published = page.getByRole('article').filter({ hasText: 'Sample waterfront upload for HW4.' });
  await expect(published).toHaveCount(1);
  await published.scrollIntoViewIfNeeded();
  await capture(page, '05-published-post');

  await page.getByRole('button', { name: 'New post' }).first().click();
  await dialog.locator('input[type=file]').setInputFiles({
    name: 'broken.png', mimeType: 'image/png', buffer: Buffer.from('not a valid image'),
  });
  await dialog.getByLabel('Caption').fill('Failed upload to roll back.');
  await dialog.getByRole('button', { name: 'Publish photo' }).click();
  const optimistic = page.getByRole('article', { includeHidden: true }).filter({ hasText: 'Failed upload to roll back.' });
  await expect(optimistic).toHaveCount(1);
  await expect(dialog.getByRole('alert')).toContainText('does not match');
  await expect(optimistic).toHaveCount(0);
  await expect(page.getByRole('article', { includeHidden: true })).toHaveCount(6);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'New post' }).first()).toBeFocused();
});

test('mobile feed has no horizontal overflow and passes automated accessibility checks', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('article')).toHaveCount(5);
  await expect(page.getByText('Illustrative posts and images. Demo only.')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await capture(page, '07-mobile');
  await audit(page);
});
