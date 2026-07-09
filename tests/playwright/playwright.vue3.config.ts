import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './vue3',
  testMatch: '**/*.spec.ts',
  retries: 0,
  timeout: 30000,
  expect: {
    timeout: 5000
  },

  outputDir: './test-results-vue3',

  use: {
    baseURL: 'http://localhost:6007',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    navigationTimeout: 10000,
    headless: true
  },
  webServer: {
    // Storybook для візуальних тестів Vue3 - використовує статичний білджений сайт
    command: 'node ../../start-storybook-server.js',
    url: 'http://localhost:6007',
    reuseExistingServer: !process.env.CI,
    timeout: 30000,
    env: { FORCE_COLOR: '1' }
  },
  reporter: [
    ['html', { outputFolder: 'playwright-report-vue3' }],
    ['list']
  ]
})
