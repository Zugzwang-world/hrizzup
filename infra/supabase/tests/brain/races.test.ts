import { randomUUID } from 'node:crypto';
import { type Transaction, transaction } from '@hrizzup/db';
import pg from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

/**
 * The brain's store at the same moment as everything around it, on the real database (migrations/*_brain.sql;
 * docs/brain/design.md, sections 3 and 7): while a run holds the store, a publish, a takedown and a deletion go on, and
 * what had to go goes as soon as the run lets go; nobody who comes at once with others gets past a limit. Every call
 * commits for real as the app's role, through `@hrizzup/db`'s `transaction()`, the way the server's do.
 *
 * It runs inside `@hrizzup/database#test:db`, after the pgTAP tests, on the same database; files run one after another
 * (vitest.config.ts). It empties the brain's store before each test and at the end, and deletes everything it makes.
 */

const address = process.env.TEST_DATABASE_URL;
if (!address) {
  throw new Error('Run these through `infra/slots/slot db test` (or `pnpm test:db`)');
}

/**
 * The longest any of them may take, in milliseconds. The brain waits 200 for a lock, once in a transaction; the rest is
 * for a slow machine. Whoever waited for the run itself would wait two seconds, and then fail.
 */
const SOON = 1_000;

let pool: pg.Pool;
let admin: pg.Client;

const person = (n: number) => `00000000-0000-4000-8000-0000b7a2${String(n).padStart(4, '0')}`;
const pageId = (n: number) => `p_q${String(n).padStart(11, '0')}`;
/** Usernames of this run alone, so a run after a broken one finds them free. */
const run = randomUUID().slice(0, 8);
const username = (n: number) => `brain_${n}_${run}`;

const digest = (more: object = {}) => ({
  v: 1,
  life: ['music'],
  ...{ loud: 40, full: 30, dark: 0, warm: 70, straight: 80, own: 12, minutes: 25 },
  bands: ['one'],
  opens: 'hand',
  things: [{ is: 'map', band: 0, far: 0, in: 'hand' }],
  ...more,
});

type Offered = { in: boolean; why?: string };
type Begun = { run: string | null; why?: string };
type Ended = { version: number | null; why?: string };

const ask = async <T>(tx: Transaction, call: string, values: unknown[] = []): Promise<T> =>
  (await tx.query<{ answer: T }>(`select (${call}) as answer`, values)).rows[0]?.answer as T;

/** Work in one transaction as this person, or as nobody. Never tried again: here that would hide a failure. */
const as = <T>(who: number | null, work: (tx: Transaction) => Promise<T>, on = pool): Promise<T> =>
  transaction(on, work, { account: who === null ? null : person(who), attempts: 1 });

const offer = (who: number, page: number, more: object = {}, place = `place ${who}`) =>
  [
    "brain.offer('page', $1, $2, $3, $4)",
    [person(who), pageId(page), digest(more), place],
  ] satisfies [string, unknown[]];
const offers = (who: number, page: number, more?: object, place?: string) =>
  as(who, (tx) => ask<Offered>(tx, ...offer(who, page, more, place)));
const forgets = (page: number, on = pool) =>
  as(null, (tx) => ask<{ gone: boolean }>(tx, 'brain.forget($1)', [pageId(page)]), on);

const publish = (page: number, name: number, replace = false) =>
  [
    'studio.page_publish(gen_random_uuid(), $1, null, 0, $2, $3, null)',
    [pageId(page), username(name), replace],
  ] satisfies [string, unknown[]];

/** Somebody's page, at an address of theirs when one is named. */
async function makes(who: number, page: number, name?: number, kind = 'person') {
  const doc = { v: 2, kind, name: 'A page', line: '', things: [] };
  await as(who, async (tx) => {
    await ask(tx, "studio.page_start($1, null, 'mine', $2, null, null, '{}')", [pageId(page), doc]);
    if (name !== undefined) await ask(tx, ...publish(page, name));
  });
}

/** What the store knows, or has written down to go, of these pages. */
async function among(table: 'records' | 'leaving', pages: number[]): Promise<number[]> {
  const { rows } = await admin.query<{ n: number }>(
    `select x.n::int as n from unnest($1::int[], $2::text[]) x(n, id)
     where brain._salted('thing:' || x.id) in (select thing from brain.${table}) order by 1`,
    [pages, pages.map(pageId)],
  );
  return rows.map(({ n }) => n);
}
const known = (...pages: number[]) => among('records', pages);
const noted = (...pages: number[]) => among('leaving', pages);

const aged = () =>
  admin.query("update brain.records set at = at - interval '2 days', came = came - 2");

/** Does `work` while a run has begun and its answer is still on the way: it holds the store until then. */
const whileItLearns = (work: () => Promise<void>): Promise<string> =>
  as(null, async (tx) => {
    const begun = await ask<Begun>(tx, 'brain.learn_begin(false)');
    expect(begun.run).not.toBeNull();
    await work();
    return begun.run as string;
  });
const ends = (its: string) =>
  as(null, (tx) =>
    ask<Ended>(tx, 'brain.learn_end($1, $2, $3, true)', [its, { ways: [] }, { records: 5 }]),
  );

async function soon<T>(work: Promise<T>): Promise<T> {
  const from = performance.now();
  const answer = await work;
  expect(performance.now() - from).toBeLessThan(SOON);
  return answer;
}

async function clean() {
  await admin.query("delete from studio.pages where id like 'p\\_q00%'");
  await admin.query("delete from auth.users where id::text like '%0000b7a2%'");
  // Names are held for a while after their account goes.
  await admin.query(
    "delete from identity.usernames where name like 'brain\\_%' and state = 'held' and account_id is null",
  );
  await admin.query("delete from common.requests where actor::text like '%0000b7a2%'");
  for (const table of ['records', 'leaving', 'refusals', 'versions', 'struck']) {
    await admin.query(`delete from brain.${table}`);
  }
  await admin.query(
    'update brain.settings set is_on = true, held = null, run = null, begun_at = null, left_at = null',
  );
}

beforeAll(async () => {
  pool = new pg.Pool({
    connectionString: address,
    max: 40,
    application_name: 'brain-races-test',
  });
  admin = new pg.Client({
    connectionString: address,
    application_name: 'brain-races-admin',
    statement_timeout: 5_000, // Whoever waits for a run that waits for them fails, instead of hanging.
  });
  await admin.connect();
});

beforeEach(async () => {
  await clean();
  await admin.query(
    `insert into auth.users (id, email, email_confirmed_at)
     select x.id::uuid, 'brain-race-' || x.n || '@races.test', now() from unnest($1::text[]) with ordinality x(id, n)`,
    [Array.from({ length: 40 }, (_, i) => person(i + 1))],
  );
});

afterAll(async () => {
  try {
    await clean();
  } finally {
    await pool.end();
    await admin.end();
  }
});

describe('while a run holds the store', () => {
  it('a refused offer, a takedown and a swap go on, and what had to go goes before anything is learnt', async () => {
    const all = [1, 2, 3, 4, 5, 6, 7];
    await makes(1, 1, 1);
    await makes(2, 2, 2);
    await makes(3, 3, 3);
    await makes(3, 4);
    await makes(5, 5, 5);
    for (const n of [1, 2, 3, 5, 6, 7]) expect(await offers(n, n)).toEqual({ in: true });
    await aged();

    const its = await whileItLearns(async () => {
      expect(await soon(offers(1, 1, { own: 1 }))).toEqual({ in: false, why: 'few' });
      // The run has this one's row too: what it says now comes in when it is next published.
      expect(await soon(offers(7, 7, { loud: 90 }))).toEqual({ in: false, why: 'error' });
      expect(await soon(forgets(2))).toEqual({ gone: true });
      const swapped = await soon(
        as(3, async (tx) => {
          const { replaced } = await ask<{ replaced: object }>(tx, ...publish(4, 3, true));
          return [replaced, await ask<Offered>(tx, ...offer(3, 4))];
        }),
      );
      expect(swapped).toEqual([{ page: pageId(3), v: 1 }, { in: true }]);
      await soon(as(5, (tx) => ask(tx, 'studio.page_hide($1, null, true)', [pageId(5)])));
      // Nothing was taken out: all of it is written down.
      expect(await known(...all)).toEqual(all);
      expect(await noted(...all)).toEqual([1, 2, 3, 5, 7]);
      // Asked again, it is written down once.
      expect(await soon(forgets(2))).toEqual({ gone: true });
      expect((await admin.query('select from brain.leaving')).rowCount).toBe(5);
      await soon(as(null, (tx) => ask(tx, 'brain.live()')));
    });

    expect(await ends(its)).toEqual({ version: null, why: 'late' });
    expect(await known(...all)).toEqual([4, 6]);
    expect(await noted(...all)).toEqual([]);
  });

  it('somebody with pages at three addresses deletes their sign-in, and waits for the store once', async () => {
    const theirs = [1, 2, 3];
    for (const n of theirs) {
      await makes(1, n, n, n === 1 ? 'person' : 'business');
      await offers(1, n);
    }
    await offers(2, 6);
    await aged();
    const its = await whileItLearns(async () => {
      await soon(admin.query('delete from auth.users where id = $1', [person(1)]));
      expect(await noted(...theirs, 6)).toEqual(theirs);
    });
    expect((await admin.query('select from studio.live')).rowCount).toBe(0);
    expect(await ends(its)).toEqual({ version: null, why: 'late' });
    expect(await known(...theirs, 6)).toEqual([6]);
  });

  it('whoever found it busy only writes notes until their transaction ends, and not after that', async () => {
    const one = new pg.Pool({ connectionString: address, max: 1 });
    try {
      await offers(1, 1);
      await offers(2, 2);
      await aged();
      await whileItLearns(async () => {
        await forgets(1, one);
      });
      expect(await noted(1, 2)).toEqual([1]);
      await forgets(2, one);
      expect(await known(1, 2)).toEqual([]);
      expect(await noted(1, 2)).toEqual([]);
    } finally {
      await one.end();
    }
  });
});

describe('a publish and a deletion that need what the other holds', () => {
  it('neither is broken off: the publish writes a note instead of waiting', async () => {
    await makes(1, 1, 1);
    await makes(1, 2);
    await offers(1, 1);
    await offers(2, 3);
    await aged();

    // The deletion holds the store, since it has already taken something out of it.
    await admin.query('begin');
    await admin.query('select brain._let_go(null, $1)', [pageId(3)]);
    // The publish holds the address, and wants the store to forget the page that stood there.
    const swap = soon(as(1, (tx) => ask<{ ok: boolean }>(tx, ...publish(2, 1, true))));
    await expect
      .poll(
        async () =>
          (
            await pool.query(
              "select from pg_stat_activity where application_name = 'brain-races-test' and wait_event_type = 'Lock'",
            )
          ).rowCount,
        { interval: 10 },
      )
      .toBe(1);
    // And now the deletion wants that address.
    const gone = admin.query('delete from studio.pages where id = $1', [pageId(1)]);
    expect((await swap).ok).toBe(true);
    expect((await gone).rowCount).toBe(1);
    await admin.query('commit');

    expect(await noted(1)).toEqual([1]);
    await admin.query('select brain._tidy()');
    expect(await known(1, 2, 3)).toEqual([]);
  });
});

describe('many at the same moment', () => {
  it('of forty offers from one place twenty come in, as one crowd', async () => {
    const all = Array.from({ length: 40 }, (_, i) => i + 1);
    await Promise.all(all.map(() => pool.query('select pg_sleep(0.05)'))); // Every connection is open.
    const answers = await Promise.all(all.map((n) => offers(n, n, {}, 'one place')));
    const came = answers.filter((answer) => answer.in).length;
    expect(await known(...all)).toHaveLength(came);
    // Whoever waited too long for their turn was refused; after the rush there is room up to twenty, and no further.
    for (let n = 1; n <= 40; n++) await offers(n, 100 + n, {}, 'one place');
    const { rows } = await admin.query(
      'select count(*)::int as records, count(distinct crowd)::int as crowds from brain.records',
    );
    expect(came).toBeLessThanOrEqual(20);
    expect(rows).toEqual([{ records: 20, crowds: 1 }]);
  });

  it('two from one place wait for each other, so they are one crowd', async () => {
    let second: Promise<Offered> | undefined;
    await as(1, async (tx) => {
      expect(await ask<Offered>(tx, ...offer(1, 1, {}, 'one place'))).toEqual({ in: true });
      second = offers(2, 2, {}, 'one place');
      await new Promise((resolve) => setTimeout(resolve, 50));
    });
    expect(await second).toEqual({ in: true });
    const { rows } = await admin.query('select from brain.records group by crowd');
    expect(rows).toHaveLength(1);
  });

  it('of ten runs begun at once one runs', async () => {
    const begun = await Promise.all(
      Array.from({ length: 10 }, () =>
        as(null, (tx) => ask<Begun>(tx, 'brain.learn_begin(false)')),
      ),
    );
    expect(begun.filter((one) => one.run !== null)).toHaveLength(1);
    expect(begun.filter((one) => one.why === 'running')).toHaveLength(9);
  });
});
