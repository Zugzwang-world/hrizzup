/**
 * Seeds the sample pages on staging (docs/design/pages.md, section 5): `pim`, `roundabout_radio` and `elements_250`, each rebuilt
 * whole and published, then read back link by link as a visitor would. It runs in the Staging workflow's step 2d
 * (`.github/scripts/seed_pages.py`, only when a page is missing or a seed file changed) and on this Mac:
 *
 *   infra/doppler/run stg -- pnpm --filter @hrizzup/web seed-pages
 *
 * It writes only to staging: before any connection or write it checks that the keys are staging's and that `DATABASE_URL` is
 * staging's own pooler (`seed/guard.ts`), then that every page file keeps its rules (`pages/check.ts`). It signs in as
 * its own account (`delivered+seed-pages@resend.dev`, no password, never sent an email) and prints only each page's name, its
 * version and its counts. A refusal names the rule, never a value.
 *
 * The work is in `seed/core.ts`, which the Database check runs on a fresh database.
 */
import { Pool } from 'pg';
import { ensureTestAccount, stagingKeys } from '../e2e/support/test-accounts.ts';
import { databaseAddress } from '../lib/db.ts';
import { SUPABASE_ROOT_CA } from '../lib/supabase-ca.ts';
import { SeedFailed, seedPages } from './seed/core.ts';
import { assertStaging, SeedRefused } from './seed/guard.ts';

const SEED_ACCOUNT = 'delivered+seed-pages@resend.dev';

async function main(): Promise<number> {
  try {
    assertStaging();
  } catch (error) {
    console.error(error instanceof SeedRefused ? error.message : 'The seed was not run');
    return 1;
  }
  const keys = stagingKeys();
  const address = databaseAddress();
  if (!keys || !address) return 1;

  const pool = new Pool({
    connectionString: address,
    ssl: { ca: SUPABASE_ROOT_CA, rejectUnauthorized: true },
    max: 2,
    connectionTimeoutMillis: 10_000,
    application_name: 'hrizzup-seed-pages',
  });
  // A dropped idle connection is reported as an 'error' event; its text could hold connection details, so nothing is logged.
  pool.on('error', () => {});
  try {
    const seedUser = await ensureTestAccount(keys, SEED_ACCOUNT);
    await seedPages(pool, seedUser, (line) => console.log(line));
  } catch (error) {
    // A `SeedFailed` names each page that failed and the rule, in words that hold no value.
    console.error(
      error instanceof SeedFailed
        ? error.message
        : `The seed failed: ${error instanceof Error ? error.name : 'an error'}`,
    );
    return 1;
  } finally {
    await pool.end();
  }
  if (process.env.GITHUB_ACTIONS !== 'true') {
    console.log("Staging's copies of these pages refresh within an hour, or at its next build.");
  }
  return 0;
}

process.exitCode = await main();
