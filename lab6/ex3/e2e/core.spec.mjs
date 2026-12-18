import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const photo = fileURLToPath(new URL('../../ex0/public/ridge.webp', import.meta.url));

async function capture(page, name) {
  const folder = process.env.LAB6_SCREENSHOTS;
  if (folder) await page.screenshot({ path: resolve(folder, name + '.png'), animations: 'disabled' });
}

async function login(page) {
  await page.getByRole('button', { name: 'Log in' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Email address').fill('student@example.com');
  await dialog.getByLabel('Password').fill('valid-password');
  await dialog.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('heading', { name: 'Create post' })).toBeVisible();
}

test('Ex0 validates registration and publishes one previewed feed post', async ({ page }) => {
  await page.goto('http://127.0.0.1:5173/');
  await page.getByRole('button', { name: 'Register' }).click();
  const dialog = page.getByRole('dialog');
  const submit = dialog.getByRole('button', { name: 'Create account' });
  await submit.click();
  await expect(dialog.getByRole('alert')).toContainText('email');
  await expect(dialog.getByRole('alert')).toContainText('password');
  await capture(page, 'ex0-validation');
  await dialog.getByLabel('Display name').fill('QA Student');
  await dialog.getByLabel('Email address').fill('student@example.com');
  await dialog.getByLabel('Password').fill('valid-password');
  await submit.click();
  await expect(dialog).toBeHidden();
  await page.getByLabel('Caption').fill('A verified feed post');
  await page.getByLabel('Photo', { exact: true }).setInputFiles(photo);
  await expect(page.getByAltText('Selected photo preview')).toBeVisible();
  await page.getByRole('button', { name: 'Publish post' }).click();
  await expect(page.getByRole('status')).toHaveText('Post published.');
  await expect(page.locator('article').filter({ hasText: 'A verified feed post' })).toHaveCount(1);
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('heading', { name: 'Create post' })).toBeHidden();
});

test('Ex1 rejects oversized media and previews, publishes and updates an avatar', async ({ page }) => {
  await page.goto('http://127.0.0.1:5174/');
  await login(page);
  const input = page.getByLabel('Photo', { exact: true });
  await input.setInputFiles({ name: 'oversized.png', mimeType: 'image/png', buffer: Buffer.alloc(5 * 1024 * 1024 + 1) });
  await expect(page.getByRole('status')).toHaveText('Image exceeds 5 MB.');
  await expect(page.getByRole('button', { name: 'Publish post' })).toBeDisabled();
  await input.setInputFiles(photo);
  await expect(page.getByAltText('Selected photo preview')).toBeVisible();
  await capture(page, 'ex1-preview');
  await page.getByLabel('Caption').fill('A verified media upload');
  await page.getByRole('button', { name: 'Publish post' }).click();
  await expect(page.getByRole('progressbar')).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('Post published.');
  await expect(page.getByText('A verified media upload', { exact: true })).toBeVisible();
  await page.getByText('Update avatar').click();
  await page.getByLabel('Avatar photo').setInputFiles(photo);
  await page.getByRole('button', { name: 'Upload avatar' }).click();
  await expect(page.getByAltText('Your avatar')).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('Avatar updated.');
});

test('Ex2 runs MCP inspection and review through the dashboard', async ({ page, request }) => {
  await page.goto('http://127.0.0.1:4200/');
  await expect(page.getByText(/inspect_component —/)).toBeVisible();
  await page.getByRole('button', { name: 'Inspect component' }).click();
  await expect(page.locator('#output')).toContainText('"dialog": true');
  await page.getByRole('button', { name: 'Run QA' }).click();
  await expect(page.locator('#status')).toHaveText('Complete', { timeout: 90_000 });
  await expect(page.locator('#accessibility')).toContainText('Snapshot');
  await expect(page.locator('#performance')).toContainText('Summary of Performance trace findings');
  const { patches } = await (await request.get('http://127.0.0.1:4200/api/state')).json();
  const blocked = await request.post('http://127.0.0.1:4200/api/review', {
    data: { id: patches[0].id, decision: 'approve' }
  });
  expect(blocked.status()).toBe(403);
  await page.getByRole('button', { name: 'Reject patch' }).scrollIntoViewIfNeeded();
  await capture(page, 'ex2-review');
  await page.getByRole('button', { name: 'Reject patch' }).click();
  await expect(page.getByText('main.tsx · rejected')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Approve patch' })).toHaveCount(0);
});
