import { chromium, defineConfig } from '@playwright/test';

const chromiumPath = process.env.CHROMIUM_PATH || chromium.executablePath();

export default defineConfig({
  testDir: './ex/ex3/e2e',
  timeout: 120_000,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { browserName: 'chromium', headless: true, viewport: { width: 1920, height: 1080 },
    launchOptions: { executablePath: chromiumPath }, trace: 'retain-on-failure' },
  webServer: [
    { command: 'npm --prefix ex/ex0 run dev -- --mode demo --host 127.0.0.1 --port 5173 --strictPort',
      url: 'http://127.0.0.1:5173', reuseExistingServer: false },
    { command: 'npm --prefix ex/ex1 run dev -- --mode demo --host 127.0.0.1 --port 5174 --strictPort',
      url: 'http://127.0.0.1:5174', reuseExistingServer: false },
    { command: 'npm --prefix ex/ex2 run dev -- --demo',
      env: { PORT: '4200', CHROMIUM_PATH: chromiumPath }, url: 'http://127.0.0.1:4200',
      reuseExistingServer: false }
  ]
});
