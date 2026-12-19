import { randomUUID } from 'node:crypto';
import { errorCode, transaction } from '@hrizzup/db';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/**
 * The accounts' and the pages' calls at the same moment, on the real database (data model, section 10, tests 11 and 19). Every call goes through
 * `@hrizzup/db`'s `transaction()`, so each commits for real as the app's role (`hrizzup_app`) with the claims set, the way
 * the server's do: the deferred owner check fires at that commit, as that role. The sign-ins these make are deleted at the
 * end, and with them every account they made (the backstop trigger).
 *
 * It runs inside `@hrizzup/database#test:db`, after the pgTAP tests, on the same database; files run one after another
 * (vitest.config.ts), so nothing else uses it meanwhile.
 */

const address = process.env.TEST_DATABASE_URL;
if (!address) {
  throw new Error('Run these through `infra/slots/slot db test` (or `pnpm test:db`)');
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let pool: pg.Pool;
let admin: pg.Client;
const signIns: string[] = [];

/** Makes a confirmed sign-in, as Supabase Auth would (the test is the owner, which may write `auth.users`). */
async function signIn(label: string): Promise<string> {
  const id = randomUUID();
  await admin.query(
    'insert into auth.users (id, email, email_confirmed_at) values ($1, $2, now())',
    [id, `${label}-${id}@races.test`],
  );
  signIns.push(id);
  return id;
}

/** A username no other test uses: lower case, letters and digits, 3 to 30 characters. */
function username(prefix: string): string {
  return `${prefix}${randomUUID().replaceAll('-', '').slice(0, 12)}`;
}

type Answer = {
  account: { id: string; username: string };
  page: { id: string };
  root_link: { id: string };
  purge: { names: string[] };
};

/**
 * One `create_account` call in its own transaction. `afterWrite` runs inside that transaction right after the call
 * returns, before the commit: the transaction stays open until it finishes (so another call can race it).
 */
function createAccount(
  who: string,
  requestId: string,
  kind: string,
  name: string,
  afterWrite?: () => Promise<void>,
): Promise<Answer> {
  return transaction(
    pool,
    async (tx) => {
      const result = await tx.query<{ answer: Answer }>(
        'select identity.create_account($1, $2, $3, $4) as answer',
        [requestId, kind, name, 'A race'],
      );
      await afterWrite?.();
      return result.rows[0]?.answer as Answer;
    },
    { account: who, lockTimeoutMs: 10_000 },
  );
}

/**
 * Sets up two calls where the second starts only after the first has written, and the first keeps its transaction open
 * until the second is waiting on a lock the first holds. No sleep decides the order, so a slow runner can't change it.
 * `holdOpen` goes inside the first call's transaction, straight after its write; `startSecond` starts the second once the
 * first has written (or has failed, so a failure can't leave the second waiting for ever); `sawWait()` is whether the second
 * was seen waiting.
 */
function raceTwo() {
  let written!: () => void;
  const hasWritten = new Promise<void>((resolve) => {
    written = resolve;
  });
  let waited = false;
  return {
    async holdOpen() {
      written();
      waited = await untilAnotherWaits();
    },
    startSecond<T>(first: Promise<unknown>, second: () => Promise<T>): Promise<T> {
      const failed = first.then(
        () => undefined,
        () => undefined,
      );
      return Promise.race([hasWritten, failed]).then(second);
    },
    sawWait: () => waited,
  };
}

/** Resolves true once a connection of the test's pool is waiting on a lock, or false after `capMs`. */
async function untilAnotherWaits(capMs = 5000): Promise<boolean> {
  const deadline = Date.now() + capMs;
  while (Date.now() < deadline) {
    const { rows } = await admin.query<{ n: number }>(
      `select count(*)::int as n from pg_stat_activity
       where application_name = 'identity-races-test' and wait_event_type = 'Lock'`,
    );
    if ((rows[0]?.n ?? 0) > 0) return true;
    await sleep(10);
  }
  return false;
}

/** What a rejected promise carried: the database's code, detail and hint. */
function refusal(settled: PromiseSettledResult<unknown>) {
  if (settled.status !== 'rejected') return null;
  const reason = settled.reason as { detail?: string; hint?: string };
  return { code: errorCode(settled.reason), detail: reason.detail, hint: reason.hint };
}

beforeAll(async () => {
  pool = new pg.Pool({
    connectionString: address,
    max: 12,
    application_name: 'identity-races-test',
  });
  admin = new pg.Client({ connectionString: address, application_name: 'identity-races-admin' });
  await admin.connect();
});

afterAll(async () => {
  try {
    if (signIns.length > 0) {
      // Deleting a sign-in deletes every account it owned: the backstop (data model, section 4.3).
      await admin.query('delete from auth.users where id = any($1::uuid[])', [signIns]);
    }
  } finally {
    await pool.end();
    await admin.end();
  }
});

describe('creating accounts at the same moment', () => {
  it('two with one name: exactly one succeeds, the other gets HZI01 taken', async () => {
    const [first, second] = [await signIn('name-a'), await signIn('name-b')];
    const name = username('race');
    // The first keeps its transaction open after its insert, until the second is seen waiting on it: the second starts
    // only once the first has written, so it reaches the same name while it is not yet committed, waits on the name's
    // primary key, then meets the committed row.
    const race = raceTwo();
    const firstCall = createAccount(first as string, randomUUID(), 'business', name, () =>
      race.holdOpen(),
    );
    const results = await Promise.allSettled([
      firstCall,
      race.startSecond(firstCall, () =>
        createAccount(second as string, randomUUID(), 'business', name),
      ),
    ]);
    expect(race.sawWait()).toBe(true);
    const fulfilled = results.filter((r) => r.status === 'fulfilled');
    const refused = results.map(refusal).filter((r) => r !== null);
    expect(fulfilled).toHaveLength(1);
    expect(refused).toEqual([{ code: 'HZI01', detail: 'taken', hint: undefined }]);
    // The winner is the one that got there first.
    expect(results[0]?.status).toBe('fulfilled');
    const { rows } = await admin.query(
      "select count(*)::int as n from identity.usernames where name = $1 and state = 'current'",
      [name],
    );
    expect(rows[0].n).toBe(1);
  });

  it("five in parallel by one sign-in, with the day's limit at 3: exactly 3 succeed", async () => {
    const { rows: limit } = await admin.query(
      'select accounts_per_day_max as n from identity.settings',
    );
    expect(limit[0].n).toBe(3);
    const who = await signIn('day');
    const results = await Promise.allSettled(
      Array.from({ length: 5 }, (_, i) =>
        createAccount(who, randomUUID(), 'business', username(`day${i}`)),
      ),
    );
    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(3);
    const refused = results.map(refusal).filter((r) => r !== null);
    expect(refused).toHaveLength(2);
    for (const r of refused) {
      expect(r.code).toBe('HZI03');
      expect(r.detail).toBe('per_day');
      expect(Number(r.hint)).toBeGreaterThan(0);
    }
    const { rows } = await admin.query(
      'select count(*)::int as n from identity.account_creations where user_id = $1',
      [who],
    );
    expect(rows[0].n).toBe(3);
  });

  it("one that commits for real succeeds: the owner check fires at that commit as the app's role", async () => {
    const who = await signIn('commit');
    const name = username('commit');
    const answer = await createAccount(who, randomUUID(), 'person', name);
    expect(answer.account.username).toBe(name);
    // A second connection sees it: it is committed, not just held by the transaction.
    const { rows } = await admin.query(
      `select a.kind, m.role, u.state, l.slug is null as root_link
       from identity.accounts a
       join identity.account_members m on m.account_id = a.id
       join identity.usernames u on u.account_id = a.id
       join identity.pages p on p.account_id = a.id
       join identity.links l on l.page_id = p.id
       where a.id = $1`,
      [answer.account.id],
    );
    expect(rows).toEqual([{ kind: 'person', role: 'owner', state: 'current', root_link: true }]);
    // The role that commits can't read the tables, so this passing proves the check runs as the owner of its function.
    const { rows: reach } = await admin.query(
      "select has_schema_privilege('hrizzup_app', 'identity', 'USAGE') as can",
    );
    expect(reach[0].can).toBe(true);
    const { rows: tables } = await admin.query(
      "select has_table_privilege('hrizzup_app', 'identity.account_members', 'SELECT') as can",
    );
    expect(tables[0].can).toBe(false);
  });
});

describe('deleting an account at the same moment', () => {
  it('two copies of one delete_account request: both answer the same, and the account is deleted once', async () => {
    const who = await signIn('delete');
    const name = username('del');
    const made = await createAccount(who, randomUUID(), 'business', name);
    const requestId = randomUUID();
    const remove = (afterWrite?: () => Promise<void>) =>
      transaction(
        pool,
        async (tx) => {
          const result = await tx.query<{ answer: unknown }>(
            'select identity.delete_account($1, $2) as answer',
            [requestId, made.account.id],
          );
          await afterWrite?.();
          return result.rows[0]?.answer;
        },
        { account: who, lockTimeoutMs: 10_000 },
      );
    // The first holds its transaction open after deleting, until the second is seen waiting on the account's lock, which
    // the second can reach only once the first has written: it waits, finds the account gone, replays, and answers the
    // first's stored answer.
    const race = raceTwo();
    const firstCall = remove(() => race.holdOpen());
    const [first, second] = await Promise.all([
      firstCall,
      race.startSecond(firstCall, () => remove()),
    ]);
    expect(race.sawWait()).toBe(true);
    expect(second).toEqual(first);
    expect(first).toEqual({
      deleted: { account_id: made.account.id },
      purge: { account: made.account.id, names: [name], directory: false },
    });
    const { rows: gone } = await admin.query(
      'select count(*)::int as n from identity.accounts where id = $1',
      [made.account.id],
    );
    expect(gone[0].n).toBe(0);
    const { rows: stored } = await admin.query(
      "select count(*)::int as n from common.requests where actor = $1 and request_id = $2 and call = 'identity.delete_account'",
      [who, requestId],
    );
    expect(stored[0].n).toBe(1);
    const { rows: held } = await admin.query(
      'select state, account_id from identity.usernames where name = $1',
      [name],
    );
    expect(held).toEqual([{ state: 'held', account_id: null }]);
  });
});

describe("deleting a business owner's sign-in", () => {
  it('then committing under `set local role anon`: the commit succeeds and the account is gone', async () => {
    // Supabase Auth's role (supabase_auth_admin) commits when a sign-in is deleted through it; the tests can't take that
    // role, so anon stands in. Neither can see schema identity, which the first assertion proves.
    const { rows: reach } = await admin.query(
      `select r.rolname from pg_roles r
       where r.rolname in ('anon', 'supabase_auth_admin') and has_schema_privilege(r.oid, 'identity', 'USAGE')`,
    );
    expect(reach).toEqual([]);

    const who = await signIn('owner-gone');
    const name = username('gone');
    const made = await createAccount(who, randomUUID(), 'business', name);

    await admin.query('begin');
    try {
      await admin.query('delete from auth.users where id = $1', [who]);
      await admin.query('set local role anon');
      await admin.query('commit'); // the deferred owner checks fire here, as anon
    } catch (error) {
      await admin.query('rollback').catch(() => {});
      throw error;
    }
    const { rows } = await admin.query(
      'select count(*)::int as n from identity.accounts where id = $1',
      [made.account.id],
    );
    expect(rows[0].n).toBe(0);
    const { rows: held } = await admin.query(
      'select state from identity.usernames where name = $1',
      [name],
    );
    expect(held).toEqual([{ state: 'held' }]);
  });
});

/** A call of the pages' set, in its own transaction as `who`; `afterWrite` is for `raceTwo`, as for `createAccount`. */
function callAs<T = unknown>(
  who: string,
  call: string,
  params: unknown[],
  afterWrite?: () => Promise<void>,
): Promise<T> {
  return transaction(
    pool,
    async (tx) => {
      const result = await tx.query<{ answer: T }>(`select ${call} as answer`, params);
      await afterWrite?.();
      return result.rows[0]?.answer as T;
    },
    { account: who, lockTimeoutMs: 10_000 },
  );
}

type Fixture = { who: string; account: string; page: string; root: string };

/** A sign-in with a business account of its own, which has its page and its root link. */
async function pageOf(label: string): Promise<Fixture> {
  const who = await signIn(label);
  const made = await createAccount(who, randomUUID(), 'business', username(label));
  return { who, account: made.account.id, page: made.page.id, root: made.root_link.id };
}

const settingsOf = (value: string) => JSON.stringify({ tokens: {}, slots: { a: value, b: value } });

/** Adds an element to the page's root link: its ID. */
async function addElement(fx: Fixture, key: string, value: string): Promise<string> {
  const answer = await callAs<{ element: { id: string } }>(
    fx.who,
    'identity.add_element($1, $2, $3, 1, $4, $5::jsonb, null, null)',
    [randomUUID(), fx.page, key, 'for_visitors', settingsOf(value)],
  );
  return answer.element.id;
}

async function draftRevision(page: string): Promise<number> {
  const { rows } = await admin.query(
    'select draft_revision as n from identity.pages where id = $1',
    [page],
  );
  return rows[0].n;
}

const publish = (fx: Fixture, revision: number, afterWrite?: () => Promise<void>) =>
  callAs(fx.who, 'identity.publish($1, $2, $3)', [randomUUID(), fx.page, revision], afterWrite);

const updateSettings = (
  fx: Fixture,
  element: string,
  revision: number,
  value: string,
  afterWrite?: () => Promise<void>,
) =>
  callAs(
    fx.who,
    'identity.update_element($1, $2, $3, $4::jsonb)',
    [randomUUID(), element, revision, JSON.stringify({ settings: JSON.parse(settingsOf(value)) })],
    afterWrite,
  );

/** The slots of an element in the page's live version: what a visitor would be given. */
async function liveSlots(page: string, element: string): Promise<Record<string, string> | null> {
  const { rows } = await admin.query(
    `select v.snapshot -> 'elements' -> $2 -> 'settings' -> 'slots' as slots
     from identity.pages p join identity.page_versions v on v.id = p.live_version_id where p.id = $1`,
    [page, element],
  );
  return rows[0]?.slots ?? null;
}

describe('placing elements at the same moment', () => {
  it('20 place_element calls on one link: the positions end dense and unique', async () => {
    const fx = await pageOf('place');
    const link = await callAs<{ link: { id: string } }>(
      fx.who,
      'identity.add_link($1, $2, $3, null, true)',
      [randomUUID(), fx.page, 'crowd'],
    );
    const elements: string[] = [];
    for (let i = 0; i < 20; i++) {
      elements.push(await addElement(fx, `audio/place-${i}`, `v${i}`));
    }
    const results = await Promise.allSettled(
      elements.map((element) =>
        callAs(fx.who, 'identity.place_element($1, $2, $3, null)', [
          randomUUID(),
          link.link.id,
          element,
        ]),
      ),
    );
    expect(results.map(refusal).filter((r) => r !== null)).toEqual([]);
    const { rows } = await admin.query(
      'select element_id, position from identity.placements where link_id = $1 order by position',
      [link.link.id],
    );
    expect(rows.map((row) => row.position)).toEqual(Array.from({ length: 20 }, (_, i) => i));
    expect(new Set(rows.map((row) => row.element_id))).toEqual(new Set(elements));
  });
});

describe('publishing while an element changes', () => {
  it('the change commits first: the publish, which read the draft before it, gets HZI05 and writes no version', async () => {
    const fx = await pageOf('pubafter');
    const element = await addElement(fx, 'audio/pub-a', 'old');
    const before = await draftRevision(fx.page);
    const race = raceTwo();
    const change = updateSettings(fx, element, 1, 'new', () => race.holdOpen());
    const results = await Promise.allSettled([
      change,
      race.startSecond(change, () => publish(fx, before)),
    ]);
    expect(race.sawWait()).toBe(true);
    expect(results[0]?.status).toBe('fulfilled');
    expect(refusal(results[1] as PromiseSettledResult<unknown>)).toEqual({
      code: 'HZI05',
      detail: String(await draftRevision(fx.page)),
      hint: undefined,
    });
    const { rows } = await admin.query(
      'select count(*)::int as n from identity.page_versions where page_id = $1',
      [fx.page],
    );
    expect(rows[0].n).toBe(0);
  });

  it('the publish commits first: the version holds the element whole as it was, and the change then applies', async () => {
    const fx = await pageOf('pubfirst');
    const element = await addElement(fx, 'audio/pub-b', 'old');
    const before = await draftRevision(fx.page);
    const race = raceTwo();
    const publishing = publish(fx, before, () => race.holdOpen());
    const results = await Promise.allSettled([
      publishing,
      race.startSecond(publishing, () => updateSettings(fx, element, 1, 'new')),
    ]);
    expect(race.sawWait()).toBe(true);
    expect(results.map((r) => r.status)).toEqual(['fulfilled', 'fulfilled']);
    expect(await liveSlots(fx.page, element)).toEqual({ a: 'old', b: 'old' });
    const { rows } = await admin.query(
      "select settings -> 'slots' as slots from identity.page_elements where id = $1",
      [element],
    );
    expect(rows[0].slots).toEqual({ a: 'new', b: 'new' });
  });

  it('at the same moment, again and again: the version holds the change whole or the publish gets HZI05, never half', async () => {
    const fx = await pageOf('publoop');
    const element = await addElement(fx, 'audio/pub-c', 'start');
    let previous = 'start';
    let published = 0;
    let refused = 0;
    for (let i = 0; i < 8; i++) {
      const value = `round-${i}`;
      const revision = i + 1;
      const before = await draftRevision(fx.page);
      const [change, publishing] = await Promise.allSettled([
        updateSettings(fx, element, revision, value),
        publish(fx, before),
      ]);
      expect(change?.status).toBe('fulfilled');
      if (publishing?.status === 'rejected') {
        expect(refusal(publishing)?.code).toBe('HZI05');
        refused += 1;
      } else {
        published += 1;
        const slots = await liveSlots(fx.page, element);
        expect(slots?.a).toBe(slots?.b);
        expect([previous, value]).toContain(slots?.a);
      }
      previous = value;
    }
    expect(published + refused).toBe(8);
  });
});

describe('showing and hiding at the same moment', () => {
  it('two set_shown calls: the last to commit wins, either way round', async () => {
    const fx = await pageOf('shown');
    const element = await addElement(fx, 'audio/shown-a', 'x');
    for (const [first, second] of [
      [false, true],
      [true, false],
    ] as const) {
      const race = raceTwo();
      const one = callAs(
        fx.who,
        'identity.set_shown($1, $2, $3)',
        [randomUUID(), element, first],
        () => race.holdOpen(),
      );
      const results = await Promise.allSettled([
        one,
        race.startSecond(one, () =>
          callAs(fx.who, 'identity.set_shown($1, $2, $3)', [randomUUID(), element, second]),
        ),
      ]);
      expect(race.sawWait()).toBe(true);
      expect(results.map((r) => r.status)).toEqual(['fulfilled', 'fulfilled']);
      const { rows } = await admin.query('select shown from identity.page_elements where id = $1', [
        element,
      ]);
      expect(rows[0].shown).toBe(second);
    }
  });
});

describe('removing a link at the same moment', () => {
  it('two copies of one remove_link request: both answer the same, and the link is removed once', async () => {
    const fx = await pageOf('remove');
    const link = await callAs<{ link: { id: string } }>(
      fx.who,
      'identity.add_link($1, $2, $3, null, true)',
      [randomUUID(), fx.page, 'gone'],
    );
    const requestId = randomUUID();
    const remove = (afterWrite?: () => Promise<void>) =>
      callAs(fx.who, 'identity.remove_link($1, $2)', [requestId, link.link.id], afterWrite);
    const race = raceTwo();
    const firstCall = remove(() => race.holdOpen());
    const [first, second] = await Promise.all([
      firstCall,
      race.startSecond(firstCall, () => remove()),
    ]);
    expect(race.sawWait()).toBe(true);
    expect(second).toEqual(first);
    expect(first).toMatchObject({ link: { id: link.link.id }, removed: true });
    const { rows: gone } = await admin.query(
      'select count(*)::int as n from identity.links where id = $1',
      [link.link.id],
    );
    expect(gone[0].n).toBe(0);
    const { rows: stored } = await admin.query(
      "select count(*)::int as n from common.requests where actor = $1 and request_id = $2 and call = 'identity.remove_link'",
      [fx.who, requestId],
    );
    expect(stored[0].n).toBe(1);
  });
});
