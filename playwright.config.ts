import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;
// Uses the installed Edge or Chrome, so no browser download is needed. Override with PW_CHANNEL=chrome.
const channel = process.env.PW_CHANNEL ?? 'msedge';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  workers: 4,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Edge'], channel, viewport: { width: 1440, height: 900 } }, testIgnore: /mobile/ },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel }, testMatch: /mobile/ },
    // Need `npx playwright install firefox webkit` once. The phone tests rely on Chromium's touch emulation, so they stay out.
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 1440, height: 900 } }, testIgnore: /mobile/ },
    { name: 'webkit', use: { ...devices['Desktop Safari'], viewport: { width: 1440, height: 900 } }, testIgnore: /mobile/ },
  ],
  webServer: { command: `npm run preview -- --port ${PORT} --strictPort`, port: PORT, reuseExistingServer: true },
});
