import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4177';

export default defineConfig({
  testDir: './tests/e2e',
  use: {
    baseURL,
    viewport: { width: 1365, height: 875 },
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run build:demo && npm run preview:demo',
    url: baseURL,
    reuseExistingServer: false,
  },
});
