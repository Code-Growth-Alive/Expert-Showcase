import { PlaywrightTestConfig } from '@playwright/test';

const config: PlaywrightTestConfig = {
  timeout: 60_000,
  testDir: 'tests/playwright',
  retries: 0,
  use: {
    headless: true,
    baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5000',
    viewport: { width: 1280, height: 800 },
    actionTimeout: 10_000,
    launchOptions: { args: ['--no-sandbox'] },
  },
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5000/healthz',
    reuseExistingServer: true,
    timeout: 120_000,
  },
};

export default config;
