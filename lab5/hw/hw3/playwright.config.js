import { defineConfig, devices } from '@playwright/test';
export default defineConfig({ testDir: './tests/browser', reporter: 'list', use: { baseURL: 'http://127.0.0.1:5183' }, projects: [
  { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
  { name: 'mobile', use: { ...devices['Pixel 7'], defaultBrowserType: 'chromium' } },
], webServer: { command: 'npm run dev -- --host 127.0.0.1 --port 5183 --strictPort', url: 'http://127.0.0.1:5183', reuseExistingServer: false } });
