import { defineConfig } from 'vitest/config';

// The database's Vitest tests: today the one that proves the scheduled jobs' reload after a push
// (tests/scheduled_jobs/, about 45 s: it parks Supabase Cron's scheduler on a lock and pauses the
// jobs for a while, then puts everything back), run by `infra/slots/slot db test` after the pgTAP
// tests, on the same fresh database. Never add `passWithNoTests`: a run that finds no test fails.
export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    // One database for every file: they run one after another, so no test's transaction ever
    // waits on another's.
    fileParallelism: false,
    testTimeout: 30_000,
  },
});
