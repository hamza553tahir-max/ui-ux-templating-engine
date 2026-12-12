import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end tests for the visual builder.
 * First run: `npx playwright install chromium` (or set PW_CHANNEL=chrome to use an installed Chrome).
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  fullyParallel: false,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'retain-on-failure',
    ...devices['Desktop Chrome'],
    viewport: { width: 1600, height: 1000 },
    channel: process.env.PW_CHANNEL || undefined,
  },
  webServer: {
    command: 'npx vite --port 5173 --strictPort',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
