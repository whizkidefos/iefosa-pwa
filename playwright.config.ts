import { defineConfig, devices } from '@playwright/test';

const production = process.env.E2E_PRODUCTION === 'true';
const port = production ? 3108 : 3107;

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60000,
  fullyParallel: false,
  retries: process.env.CI ? 2 : 0,
  reporter: 'list',
  use: { baseURL: `http://localhost:${port}`, trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: { command: `npm run ${production ? 'start' : 'dev'} -- --port ${port}`, url: `http://localhost:${port}/contact`, reuseExistingServer: false, timeout: 180000 },
});
