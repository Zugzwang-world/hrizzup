import projects from '../../../../infra/supabase/project/settings.json' with { type: 'json' };
import { stagingKeys } from '../../e2e/support/test-accounts.ts';
import { databaseAddress } from '../../lib/db.ts';

/**
 * The seed writes only to staging (docs/design/pages.md, section 5.3, rule 1), and this decides it before any connection is made
 * or any write: staging's keys, and a database address that is staging's own pooler. `stagingKeys()` alone checks only
 * `SUPABASE_URL`, so a stray `DATABASE_URL` could otherwise write another project's pages.
 *
 * Every refusal names the rule that failed and never a value: not an address, not a key, not a user name.
 */

/** The seed was refused, or a page could not be seeded: the message is safe to print. */
export class SeedRefused extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SeedRefused';
  }
}

const STAGING_REF = projects.environments.staging.project_ref;
const POOLER_SUFFIX = '.pooler.supabase.com';
/** What a connection option could use to reach another host than the address names. */
const HOST_OPTIONS = ['host', 'hostaddr', 'service', 'options'];

type Env = Readonly<Record<string, string | undefined>>;

/** Every rule the environment breaks, one line each; empty when it is staging's. */
export function stagingProblems(env: Env): string[] {
  const problems: string[] = [];
  try {
    if (stagingKeys(env as NodeJS.ProcessEnv) === null) {
      problems.push(
        "staging's keys are needed: SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY and SUPABASE_SECRET_KEY (run it as infra/doppler/run stg -- …)",
      );
    }
  } catch {
    problems.push("SUPABASE_URL is not staging's project: the seed writes only to staging");
  }

  let address: string | null = null;
  try {
    address = databaseAddress(env);
  } catch {
    problems.push(
      'DATABASE_URL is not set up as the runbook describes (the password placeholder and SUPABASE_DB_PASSWORD)',
    );
    return problems;
  }
  if (address === null) {
    problems.push('DATABASE_URL is needed');
    return problems;
  }
  let url: URL;
  try {
    url = new URL(address);
  } catch {
    problems.push('DATABASE_URL is not an address');
    return problems;
  }
  if (!url.hostname.endsWith(POOLER_SUFFIX)) {
    problems.push("DATABASE_URL's host is not Supabase's shared pooler (*.pooler.supabase.com)");
  }
  if (decodeURIComponent(url.username) !== `postgres.${STAGING_REF}`) {
    problems.push("DATABASE_URL's user is not postgres.<staging's project ID>");
  }
  if (HOST_OPTIONS.some((option) => url.searchParams.has(option))) {
    problems.push('DATABASE_URL carries an option that could change its host');
  }
  return problems;
}

/** Throws `SeedRefused` unless the environment is staging's; the message lists each rule that failed. */
export function assertStaging(env: Env = process.env): void {
  const problems = stagingProblems(env);
  if (problems.length > 0) {
    throw new SeedRefused(`The seed was not run: ${problems.join('; ')}`);
  }
}
