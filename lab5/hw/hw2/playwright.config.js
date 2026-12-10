import { defineConfig } from '@playwright/test';
export default defineConfig({ testDir: './tests/browser', use: { baseURL: 'http://127.0.0.1:5182' }, webServer: [
  { command: 'npm run dev:api', url: 'http://127.0.0.1:3002/api/v2/reels', reuseExistingServer: false },
  { command: 'npm run dev -- --port 5182 --strictPort', url: 'http://127.0.0.1:5182', reuseExistingServer: false },
] });
