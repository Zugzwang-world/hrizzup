import { defineConfig } from '@playwright/test';
import { runKey } from './e2e/support/run.ts';
import { signedOutState } from './e2e/support/states.ts';

// This check run's own key, made once here and passed to every test process (e2e/support/run.ts).
runKey();

/**
 * The Screen check: the screen sizes (e2e/screens.spec.ts) and the journeys (e2e/journeys/),
 * in Chromium and WebKit. Every test that opens a page runs in both, at every size; a journey that
 * only calls the API and never opens a page is tagged `@api-only` and runs once, in Chromium (the
 * WebKit project leaves the tag out; e2e/support/api-only.ts guards it). It runs against BASE_URL:
 * a pull request's preview (in CI), staging, or this Mac (default, http://localhost:3000). On a
 * protected Vercel deployment, global-setup.ts trades the protection bypass for automation
 * (VERCEL_AUTOMATION_BYPASS_SECRET) for Vercel's bypass cookie, which each browser starts with, so
 * the secret itself never travels with the browsers' requests (e2e/support/bypass.ts). Traces,
 * screenshots on failure and video are off, because they would record the cookies.
 */
export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.spec.ts',
  // A step's done-test is run by hand against staging, never in a check: none lives under e2e/done/ today,
  // and the check keeps leaving that folder out (e2e/config.test.ts pins it).
  testIgnore: '**/done/**',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  // One retry in GitHub, so a test that fails for a reason outside our code (a network blip)
  // shows it; but a test that passes only on its retry fails the check (CLAUDE.md, "How checks
  // behave"), so flakiness is never hidden: it's found, and fixed (e2e/config.test.ts keeps both).
  retries: process.env.CI ? 1 : 0,
  failOnFlakyTests: Boolean(process.env.CI),
  timeout: 120_000,
  // In GitHub the check runs on four machines, each with `--shard=N/4`: the parts reporter gives
  // each one its tests, balanced on last time's measured times, and leaves the record the check's
  // joining job adds up (e2e/support/parts.ts, e2e/test-times.json; no effect without --shard).
  reporter: process.env.CI ? [['github'], ['list'], ['./e2e/support/parts.ts']] : [['list']],
  globalSetup: './e2e/global-setup.ts',
  globalTeardown: './e2e/global-teardown.ts',
  use: {
    baseURL: process.env.BASE_URL ?? 'http://localhost:3000',
    trace: 'off',
    screenshot: 'off',
    video: 'off',
  },
  projects: [
    {
      name: 'chromium',
      use: { browserName: 'chromium', storageState: signedOutState('chromium') },
    },
    {
      name: 'webkit',
      // The journeys that never open a page run once, in Chromium (e2e/support/api-only.ts).
      grepInvert: /@api-only/,
      use: { browserName: 'webkit', storageState: signedOutState('webkit') },
    },
  ],
});
