import { randomUUID } from 'node:crypto';
import { type Transaction, transaction } from '@hrizzup/db';
import { emptyPage } from '@hrizzup/page';
import { shelf } from '@hrizzup/shelf/all';
import pg from 'pg';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { localDatabaseOrThrow } from '@/lib/social/local-database.ts';
import { resetCache } from './cache.ts';
import { onStaging, redisInMemory, report, WAYS } from './testing.ts';

/**
 * The whole way round on a real database: a page is offered, stands a day, a run learns from it, what it learnt is live, an admin sees
 * and strikes it, and once its owner says no it is gone. What the stand-ins of the other tests only assume is proven here: the calls'
 * names, their arguments and what they answer (docs/brain/design.md, section 3).
 *
 * The brain has one settings row for everybody, so unlike social's tests this one leaves nothing: everything runs inside one
 * transaction that is rolled back at the end, and what the code under test begins and commits are savepoints in it.
 *
 *   SOCIAL_DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:$(infra/slots/slot env | sed -n 's/^export SUPABASE_DB_PORT=//p')/postgres" \
 *     pnpm --filter @hrizzup/web exec vitest run lib/brain/brain.db.test.ts
 *
 * Without `SOCIAL_DATABASE_URL` the file does not run, as social's.
 */

const url = process.env.SOCIAL_DATABASE_URL;

const DIGEST = {
  v: 1,
  life: ['music'],
  loud: 30,
  full: 40,
  dark: 20,
  warm: 60,
  straight: 90,
  own: 5,
  minutes: 12,
  bands: ['grid'],
  opens: 'hand',
  things: [{ is: 'picture', band: 0, far: 0, in: 'hand' }],
};
const held = vi.hoisted(() => ({
  pool: null as object | null,
  admin: null as string | null,
  digest: null as unknown,
}));
const learn = vi.fn();
vi.mock('@/lib/db.ts', () => ({ database: () => held.pool }));
vi.mock('@/lib/console.ts', () => ({
  consoleAdmin: async () => held.admin && { account: held.admin, pool: held.pool },
}));
vi.mock('next/server', () => ({ after: () => {} }));
vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NOT_FOUND');
  },
}));
vi.mock('./package.ts', async (original) => ({
  ...(await original<typeof import('./package.ts')>()),
  digest: () => {
    if (held.digest === null) throw new Error('unreadable');
    return held.digest;
  },
  // biome-ignore lint/correctness/useYield: the stand-in is done at once.
  *learning(...given: unknown[]) {
    return learn(...given);
  },
}));
const { forgetPage, offerPage } = await import('./gate.ts');
const { learnt } = await import('./live.ts');
const { learnOnce } = await import('./run.ts');
const { goBack, readConsole, strike, switchOn } = await import('./console.ts');

let client: pg.Client;
const PERSON = randomUUID();
const PAGE = `p_${PERSON.slice(0, 8)}`;

const asPerson = <T>(work: (tx: Transaction) => Promise<T>) =>
  transaction(held.pool as never, work, { account: PERSON });
const asOwner = async (text: string, values: unknown[] = []) => {
  await client.query('reset role');
  return (await client.query(text, values)).rows;
};
const counted = async (table: string) =>
  Number((await asOwner(`select count(*) as n from brain.${table}`))[0].n);

const publish = () =>
  asPerson((tx) =>
    offerPage(tx, {
      who: { id: PERSON, testAccount: false },
      sort: 'mine',
      id: PAGE,
      version: emptyPage('person', 'Ada'),
      link: { show: [], hide: [], news: 'show' },
      steps: [],
      shelf,
      place: 'a place',
      learn: true,
    }),
  );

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
  vi.spyOn(console, 'log').mockImplementation(() => {});
  held.digest = DIGEST;
  await client.query('begin');
  await client.query("set local lock_timeout = '5s'");
  // Whatever stands there already, this one starts as a new brain does.
  await client.query('delete from brain.versions');
  await client.query('delete from brain.records');
  await client.query('delete from brain.struck');
  await client.query('delete from brain.refusals');
  await client.query(
    'update brain.settings set is_on = true, held = null, run = null, begun_at = null, left_at = null',
  );
  held.admin = randomUUID();
  await client.query(
    `insert into auth.users (id, email, email_confirmed_at)
     select one, one || '@brain.test', now() from unnest(array[$1, $2]::uuid[]) as one`,
    [PERSON, held.admin],
  );
  await client.query("insert into private.admins (user_id, note) values ($1, 'A test admin')", [
    held.admin,
  ]);
  const query = (text: string, values?: unknown[]) => {
    if (text === 'begin') return client.query('reset role; savepoint work');
    if (text === 'commit') return client.query('release savepoint work');
    if (text === 'rollback') return client.query('rollback to savepoint work');
    return client.query(text, values);
  };
  held.pool = { connect: async () => ({ query, release: () => {} }) };
});
afterEach(async () => {
  if (url) await client.query('rollback');
  resetCache();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe.skipIf(!url)('the brain, the whole way round', () => {
  it('offers, learns, is live, is struck, goes back, and forgets', async () => {
    expect(await learnt()).toMatchObject({ version: 0, ways: [], struck: [] });
    await publish();
    expect(await counted('records')).toBe(1);

    // It stands a day before anything is read.
    learn.mockReturnValue({
      knowledge: { ways: [], dose: {}, reach: 1 },
      report: report({ ways: [], ones: 0, records: 0 }),
      passed: true,
    });
    expect(await learnOnce()).toEqual({ version: 1, passed: true });
    expect(learn).toHaveBeenLastCalledWith([], []);
    expect(await learnOnce()).toEqual({ version: null, why: 'not yet' });

    await asOwner("update brain.records set at = at - interval '25 hours'");
    learn.mockReturnValue({
      knowledge: { ways: WAYS, dose: {}, reach: 2 },
      report: report(),
      passed: true,
    });
    expect(await learnOnce(held.admin)).toEqual({ version: 2, passed: true });
    const { own: _, minutes: __, ...kept } = DIGEST;
    expect(learn).toHaveBeenLastCalledWith(
      [expect.objectContaining({ voice: 1, crowd: 1, kind: 'page', digest: kept, before: null })],
      [],
    );
    expect(await learnt()).toMatchObject({ version: 2, ways: WAYS, reach: 2, struck: [] });

    await strike('first-0a1b2c3d', true);
    expect((await learnt()).struck).toEqual(['first-0a1b2c3d']);
    await goBack(1);
    expect(await learnt()).toMatchObject({ version: 1, ways: [] });
    await goBack(null);
    const { told, live } = await readConsole();
    expect(live).toMatchObject({ version: 2, struck: ['first-0a1b2c3d'], due: false });
    expect(told).toMatchObject({ on: true, held: null, running: false });
    expect(told.versions.map((one) => [one.version, one.passed, one.stale])).toEqual([
      [2, true, false],
      [1, true, false],
    ]);
    expect(told.arrivals).toEqual([{ day: expect.any(String), kind: 'page', times: null }]);
    await switchOn(false);
    expect(await learnt()).toMatchObject({ version: 0, ways: [], struck: ['first-0a1b2c3d'] });
    expect(await learnOnce(held.admin)).toEqual({ version: null, why: 'off' });
    await switchOn(true);

    await asPerson((tx) => forgetPage(tx, PAGE));
    expect(await counted('records')).toBe(0);
    expect((await readConsole()).told.versions[0]).toMatchObject({ version: 2, stale: true });
    await expect(goBack(2)).rejects.toMatchObject({ code: 'P0002' });
  });

  it('takes out what it knew when a page can’t be read, and counts it', async () => {
    await publish();
    held.digest = null;
    await publish();
    expect(await counted('records')).toBe(0);
    expect((await readConsole()).told.refusals).toEqual([
      { day: expect.any(String), why: 'shape', times: null },
    ]);
  });

  it('lets a publish commit when the call itself breaks', async () => {
    await asOwner('alter function brain.offer(text, uuid, text, jsonb, text) rename to gone');
    await asPerson(async (tx) => {
      await tx.query("select set_config('hrizzup.published', 'yes', false)");
      await offerPage(tx, {
        who: { id: PERSON, testAccount: false },
        sort: 'mine',
        id: PAGE,
        version: emptyPage('person', 'Ada'),
        link: { show: [], hide: [], news: 'show' },
        steps: [],
        shelf,
        place: null,
        learn: true,
      });
    });
    expect(await asOwner("select current_setting('hrizzup.published') as at")).toEqual([
      { at: 'yes' },
    ]);
  });

  it('refuses anybody but an admin itself, whatever the site believes', async () => {
    held.admin = PERSON;
    for (const press of [readConsole, () => strike('first-0a1b2c3d', true), () => goBack(null)]) {
      await expect(press()).rejects.toMatchObject({ code: '42501' });
    }
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(await learnOnce(PERSON)).toEqual({ version: null, why: 'broken' });
  });
});
