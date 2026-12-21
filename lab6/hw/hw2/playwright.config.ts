import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4312';

export default defineConfig({
  testDir: './tests/e2e',
  workers: 1,
  timeout: 90_000,
  use: { baseURL, viewport: { width: 1365, height: 875 },
    launchOptions: { executablePath: process.env.CHROMIUM_PATH }, trace: 'retain-on-failure' },
  webServer: { command: 'npm run dev', url: baseURL, reuseExistingServer: false,
    env: { HW2_PORT: '4312', HW2_MODE: 'demo', HW2_WORKSPACE: '', HW2_PATCH_FILE: '', HW2_AUDIT_URL: '' } },
});
