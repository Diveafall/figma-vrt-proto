import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  outputDir: './test-results',
  snapshotDir: './baselines',
  use: {
    baseURL: 'http://localhost:3000',
    screenshot: 'only-on-failure',
  },
  expect: {
    toHaveScreenshot: {
      maxDiffPixelRatio: 0.05, // 5% tolerance
      threshold: 0.3, // per-pixel color tolerance
    },
  },
  webServer: {
    command: 'pnpm run dev',
    port: 3000,
    reuseExistingServer: true,
    cwd: '..',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        browserName: 'chromium',
      },
    },
  ],
});
