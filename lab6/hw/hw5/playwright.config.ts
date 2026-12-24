import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4315';

export default defineConfig({
  testDir: './tests/e2e',
  workers: 1,
  timeout: 90_000,
  use: { baseURL, viewport: { width: 1365, height: 875 },
    launchOptions: { executablePath: process.env.CHROMIUM_PATH }, trace: 'retain-on-failure' },
  webServer: { command: 'npm run dev', url: baseURL, reuseExistingServer: false,
    env: { HW5_PORT: '4315', HW5_MODE: 'demo', HW5_WORKSPACE: '', HW5_PATCH_FILE: '', HW5_AUDIT_URL: '' } },
});
