import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: '../tests/visual',
  testMatch: '**/*.vue2.spec.ts',
  retries: 0,
  timeout: 30000,
  expect: {
    timeout: 5000
  },
  use: {
    baseURL: 'http://localhost:6006',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    navigationTimeout: 10000,
    headless: true
  },
  webServer: {
    command: 'npm run storybook',
    url: 'http://localhost:6006',
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
    env: { FORCE_COLOR: '1', BROWSER: 'false' }
  },
  reporter: [
    ['html', { outputFolder: '../playwright-report-vue2' }],
    ['list']
  ]
})

