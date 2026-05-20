import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/specs',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 3 : 0,
  workers: process.env.CI ? 3 : 2,
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['json', { outputFile: 'results/results.json' }],
  ],
  use: {
    baseURL: 'https://dummyjson.com',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'dummyjson-project',
      testMatch: '**/auth-chain.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'https://dummyjson.com',
      },
    },
    {
      name: 'data-project',
      testMatch: '**/data-brutal.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'https://dummyjson.com',
      },
    },
    {
      name: 'chain-project',
      testMatch: '**/multi-api-chain.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'https://dummyjson.com',
      },
    },
  ],
});
