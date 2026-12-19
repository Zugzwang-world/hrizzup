import { randomUUID } from 'node:crypto';
import { errorCode, transaction } from '@hrizzup/db';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/**
 * The accounts' calls at the same moment, on the real database (data model, section 10, test 11). Every call goes through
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

type Answer = { account: { id: string; username: string }; purge: { names: string[] } };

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
