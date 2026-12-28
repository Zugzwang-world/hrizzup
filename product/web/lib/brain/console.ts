import { type Transaction, transaction } from '@hrizzup/db';
import { notFound } from 'next/navigation';
import { consoleAdmin } from '@/lib/console.ts';
import { clearLearnt } from './cache.ts';
import type { Live } from './live.ts';
import type { Report } from './package.ts';
import { learnOnce, type Run } from './run.ts';

/**
 * What an admin can see and do (docs/brain/design.md, section 3). Each call first asks the site's own question, whether this is an
 * admin, and anyone else gets "not found"; the database then asks its own. Every change takes the shared copy away, so it holds for
 * the next idea anybody gets.
 */

/** What the database tells an admin. Its counts go in steps of five, and null is one to four. */
export type Told = {
  on: boolean;
  held: number | null;
  running: boolean;
  begun_at: string | null;
  versions: {
    version: number;
    made_at: string;
    passed: boolean;
    stale: boolean;
    report: Report | null;
  }[];
  arrivals: { day: string; kind: 'page' | 'remix'; times: number | null }[];
  refusals: { day: string; why: string; times: number | null }[];
  struck: { way: string; at: string }[];
};

async function adminOrNotFound() {
  const admin = await consoleAdmin();
  if (!admin) notFound();
  return admin;
}

async function asAdmin<T>(work: (tx: Transaction) => Promise<T>): Promise<T> {
  const { account, pool } = await adminOrNotFound();
  return transaction(pool, work, { account });
}

async function change(call: string, values: unknown[]): Promise<void> {
  await asAdmin((tx) => tx.query(`select brain.${call}`, values));
  await clearLearnt();
}

/** Everything the page shows, in one trip. */
export function readConsole(): Promise<{ told: Told; live: Live }> {
  return asAdmin(async (tx) => {
    const { rows } = await tx.query<{ told: Told; live: Live }>(
      'select brain.console() as told, brain.live() as live',
    );
    return rows[0] as { told: Told; live: Live };
  });
}

/** Nobody is offered this way any more, or they may be again. */
export const strike = (way: string, isStruck: boolean) => change('strike($1, $2)', [way, isStruck]);

/** This version and nothing newer. Null: go on learning. */
export const goBack = (version: number | null) => change('go_back($1::integer)', [version]);

export const switchOn = (isOn: boolean) => change('switch_on($1)', [isOn]);

export async function learnNow(): Promise<Run> {
  return learnOnce((await adminOrNotFound()).account);
}
