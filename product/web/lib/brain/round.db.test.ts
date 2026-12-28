import { randomUUID } from 'node:crypto';
import { type Transaction, transaction } from '@hrizzup/db';
import pg from 'pg';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { localDatabaseOrThrow } from '@/lib/social/local-database.ts';
import { changed, people } from '../../../packages/brain/src/fixtures/people.ts';
import { resetCache } from './cache.ts';
import { onStaging, redisInMemory } from './testing.ts';

/**
 * The whole way round with the real learner, on a real database (docs/brain/design.md, sections 3 to 5): three hundred invented people
 * offer their pages through the database's own call, a day passes, one run learns from them, and what it learnt is live and on the
 * console; a strike holds in the next run, and going back works. Nothing here is mocked but the site's own ties to Vercel and Next.js.
 *
 * Like `brain.db.test.ts` it leaves nothing: everything runs inside one transaction that is rolled back. The one settings row is
 * shared, so run it where nobody else is learning:
 *
 *   SOCIAL_DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:<port>/postgres" \
 *     pnpm --filter @hrizzup/web exec vitest run lib/brain/round.db.test.ts
 *
 * Without `SOCIAL_DATABASE_URL` the file does not run.
 */

const url = process.env.SOCIAL_DATABASE_URL;

const held = vi.hoisted(() => ({
  pool: null as object | null,
  admin: null as string | null,
  fetched: 0,
  calls: [] as string[],
}));
vi.mock('@/lib/db.ts', () => ({ database: () => held.pool }));
vi.mock('@/lib/console.ts', () => ({
  consoleAdmin: async () => held.admin && { account: held.admin, pool: held.pool },
}));
vi.mock('next/server', () => ({ after: () => {} }));
vi.mock('next/cache', () => ({ revalidatePath: () => {} }));
vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NOT_FOUND');
  },
}));
const { learnt } = await import('./live.ts');
const { learnOnce } = await import('./run.ts');
const { goBack, readConsole, strike } = await import('./console.ts');
const { viewOf } = await import('./view.ts');
const { default: BrainPage } = await import('@/app/console/brain/page.tsx');

/** The invented people: what they do by themselves, and three habits that some of them share. */
const HABITS = [
  { way: ['band', 'picture', 'side'], share: 0.7 },
  { way: ['beside', 'map', 'words'], share: 0.7 },
  { way: ['first', 'sign or title', ''], share: 0.7 },
] as const;
const MANY = 300;
/** Who changed their page again after a few days, so that the store holds what stayed. */
const CHANGED = 60;

/** As the page's markup writes a line. */
const escaped = (line: string) =>
  line.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/'/g, '&#x27;');

let client: pg.Client;
const asPerson = <T>(account: string, work: (tx: Transaction) => Promise<T>) =>
  transaction(held.pool as never, work, { account });
const asOwner = async (text: string, values: unknown[] = []) => {
  await client.query('reset role');
  return (await client.query(text, values)).rows;
};

/** Offers the way the gate does, as each person, and leaves each record where it would stand a few days later. */
async function seed(): Promise<void> {
  const all = people(MANY, 'round trip', { habits: HABITS as never });
  const offer = (voice: string, thing: string, digest: object) =>
    asPerson(voice, (tx) =>
      tx.query('select brain.offer($1, $2::uuid, $3, $4::jsonb, $5)', [
        'page',
        voice,
        thing,
        JSON.stringify({ ...digest, own: 9, minutes: 30 }),
        null,
      ]),
    );
  const voices = all.map(() => randomUUID());
  for (const [at, one] of all.entries()) await offer(voices[at] as string, `p_${at}`, one.digest);
  // The pages as they stood three days ago; what some changed since then is what stayed.
  await asOwner("update brain.records set at = now() - interval '3 days'");
  for (const [at, one] of all.slice(0, CHANGED).entries()) {
    const now = changed(one, { ...one.digest, full: (one.digest.full + 50) % 100 }).digest;
    await offer(voices[at] as string, `p_${at}`, now);
  }
  await asOwner(
    `update brain.records set came = current_date - (id % 40)::integer, at = now() - interval '2 days'`,
  );
}

beforeAll(async () => {
  if (!url) return;
  localDatabaseOrThrow(url);
  client = new pg.Client({ connectionString: url });
  await client.connect();
});
afterAll(async () => {
  await client?.end();
});

beforeEach(async () => {
  if (!url) return;
  onStaging(vi.stubEnv);
  resetCache(redisInMemory());
  held.fetched = 0;
  held.calls = [];
  await client.query('begin');
  await client.query("set local lock_timeout = '5s'");
  await client.query('delete from brain.versions');
  await client.query('delete from brain.records');
  await client.query('delete from brain.struck');
  await client.query('delete from brain.refusals');
  await client.query(
    'update brain.settings set is_on = true, held = null, run = null, begun_at = null, left_at = null',
  );
  held.admin = randomUUID();
  await client.query(
    `insert into auth.users (id, email, email_confirmed_at) values ($1, $2, now())`,
    [held.admin, `${held.admin}@brain.test`],
  );
  await client.query("insert into private.admins (user_id, note) values ($1, 'A test admin')", [
    held.admin,
  ]);
  const query = async (text: string, values?: unknown[]) => {
    if (text === 'begin') return client.query('reset role; savepoint work');
    if (text === 'commit') return client.query('release savepoint work');
    if (text === 'rollback') return client.query('rollback to savepoint work');
    const answered = await client.query(text, values);
    // What a call hands the site, as the site's own driver would count it.
    if (text.includes('brain.learn_begin')) {
      held.fetched += Buffer.byteLength(JSON.stringify(answered.rows));
      held.calls.push('learn_begin');
    }
    return answered;
  };
  held.pool = { connect: async () => ({ query, release: () => {} }) };
});
afterEach(async () => {
  if (url) await client.query('rollback');
  resetCache();
  vi.unstubAllEnvs();
});

describe.skipIf(!url)('the brain, with the real learner', () => {
  it('learns from three hundred people, shows it, holds a strike and goes back', {
    timeout: 60_000,
  }, async () => {
    await seed();
    const [{ n }] = await asOwner('select count(*)::int as n from brain.records');
    expect(n).toBe(MANY);
    expect(
      (await asOwner('select count(*)::int as n from brain.records where before is not null'))[0]
        ?.n,
    ).toBe(CHANGED);

    // Every record was last offered two days ago, so every one has stood for a day and the run takes all of them in.
    const began = performance.now();
    const first = await learnOnce();
    const took = Math.round(performance.now() - began);
    expect(first).toMatchObject({ version: 1, passed: true });
    expect(took).toBeLessThan(10_000);
    process.stderr.write(
      `brain round trip: ${MANY} records, one run in ${took} ms, learn_begin answered ${held.fetched} bytes\n`,
    );

    const now = await learnt();
    expect(now.version).toBe(1);
    expect(now.ways.length).toBeGreaterThan(0);
    const { told, live } = await readConsole();
    const view = viewOf(told, live, Date.now());
    expect(view.ways.length).toBeGreaterThan(0);
    expect(told.versions[0]).toMatchObject({ version: 1, passed: true });
    expect(told.versions[0]?.report?.ones).toBeGreaterThanOrEqual(MANY - 5);
    expect(view.standing).toContain('version 1 is live');

    // The report is on the console's page itself: the version, what it learnt as sentences, and examples from the panel's pages.
    const page = renderToStaticMarkup(await BrainPage());
    expect(page).toContain('version 1 is live');
    expect(page).toContain(escaped(view.ways[0]?.says as string));
    expect(page).toContain('data-testid="brain-examples"');

    // A strike holds: the way is not on the console's list, and the next run doesn't learn it again.
    const [struck] = view.ways;
    if (!struck) throw new Error('no way to strike');
    await strike(struck.id, true);
    expect(await learnOnce(held.admin)).toMatchObject({ version: 2, passed: true });
    const after = await readConsole();
    expect(after.live.struck).toEqual([struck.id]);
    expect(renderToStaticMarkup(await BrainPage())).toContain('version 2 is live');
    const ids = view.ways.map(({ id }) => id);
    expect(viewOf(after.told, after.live, Date.now()).ways.map(({ id }) => id)).toEqual(
      ids.filter((id) => id !== struck.id),
    );
    expect(viewOf(after.told, after.live, Date.now()).struck.map(({ id }) => id)).toEqual([
      struck.id,
    ]);

    // Going back: version 1 is live, newer ones wait; going on again brings the newest back.
    await goBack(1);
    expect((await learnt()).version).toBe(1);
    expect((await learnt()).struck).toEqual([struck.id]);
    await goBack(null);
    expect((await learnt()).version).toBe(2);
  });
});
