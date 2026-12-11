import { defineConfig, devices } from '@playwright/test';

const PORT = 3100;
const API_PORT = 3101;
const ORIGIN_SECRET = 'e2e-only-secret-with-at-least-32-characters';
// Set to test a deployed site instead of starting one.
const liveUrl = process.env['E2E_BASE_URL'];
const isCI = Boolean(process.env['CI']);

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: liveUrl ?? `http://localhost:${PORT}`, trace: 'on-first-retry' },
  projects: [
    { name: 'chromium', use: devices['Desktop Chrome'] },
    { name: 'firefox', use: devices['Desktop Firefox'] },
    { name: 'webkit', use: devices['iPhone 15'] },
  ],
  // The same layout as production: the Worker serves the web build and forwards /api to the API.
  // Run `npm run build` first.
  webServer: liveUrl
    ? []
    : [
        {
          command: 'npm start -w api',
          url: `http://localhost:${API_PORT}/api/health`,
          env: { PORT: String(API_PORT), HOST: 'localhost', ORIGIN_SECRET },
          reuseExistingServer: false,
        },
        {
          command: `npm run dev -w edge -- --port ${PORT} --var API_ORIGIN:http://localhost:${API_PORT} --var ORIGIN_SECRET:${ORIGIN_SECRET}`,
          url: `http://localhost:${PORT}/en/`,
          env: { WRANGLER_SEND_METRICS: 'false' },
          reuseExistingServer: false,
        },
      ],
});
