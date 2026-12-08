import { defineConfig, devices } from '@playwright/test';

const PORT = 3100;
const isCI = Boolean(process.env['CI']);

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: `http://localhost:${PORT}`, trace: 'on-first-retry' },
  projects: [
    { name: 'chromium', use: devices['Desktop Chrome'] },
    { name: 'firefox', use: devices['Desktop Firefox'] },
    { name: 'webkit', use: devices['iPhone 15'] },
  ],
  webServer: {
    // Serves the production build, so run `npm run build` first.
    command: 'npm start -w api',
    url: `http://localhost:${PORT}/en/`,
    env: { PORT: String(PORT), HOST: 'localhost' },
    reuseExistingServer: false,
  },
});
