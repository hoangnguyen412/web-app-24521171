import { defineConfig } from '@playwright/test';
const baseURL = 'http://127.0.0.1:4183';

export default defineConfig({
  testDir: 'tests/e2e', workers: 1,
  use: { baseURL, viewport: { width: 1365, height: 900 }, launchOptions: { executablePath: process.env.CHROMIUM_PATH } },
  webServer: { command: 'npm run build && npm run preview', url: baseURL, reuseExistingServer: false },
});
