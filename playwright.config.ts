import { defineConfig, devices } from '@playwright/test'

const ciBuild = process.env.MEDCALC_CI_BUILD === '1'
const preview = 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort'

export default defineConfig({
  forbidOnly: ciBuild,
  // Avoid embedding commit authors, diffs and PR titles in published reports.
  ...(ciBuild && { captureGitInfo: { commit: false, diff: false }, metadata: { ci: {} } }),
  testDir: './tests/e2e',
  fullyParallel: true,
  workers: 2,
  retries: 0,

  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: 'http://127.0.0.1:4173',
    screenshot: ciBuild ? 'off' : 'only-on-failure',
    trace: ciBuild ? 'off' : 'retain-on-failure',
  },

  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'mobile',
      use: { ...devices['Pixel 7'] },
    },
  ],

  webServer: {
    command: ciBuild ? preview : 'npm run build && ' + preview,
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: false,
    timeout: 120000,
  },
})
