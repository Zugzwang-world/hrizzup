import { createHash } from 'node:crypto';
import { errorCode, type Transaction, transaction } from '@hrizzup/db';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/**
 * The studio's calls at the same moment, on the real database (migrations/*_studio_drafts.sql): no change is lost or doubled,
 * no limit is passed by twenty at once, and a page that is deleted leaves nothing behind. Every call commits for real as the
 * app's role, through `@hrizzup/db`'s `transaction()`, the way the server's do.
 *
 * It runs inside `@hrizzup/database#test:db`, after the pgTAP tests, on the same database; files run one after another
 * (vitest.config.ts). The limits it lowers are put back, and everything it makes is deleted at the end.
 */

const address = process.env.TEST_DATABASE_URL;
if (!address) {
  throw new Error('Run these through `infra/slots/slot db test` (or `pnpm test:db`)');
}

let pool: pg.Pool;
let admin: pg.Client;

/** The hash of one browser's secret, one for each number. */
const browser = (n: number) => createHash('sha256').update(`studio race ${n}`).digest();
const person = (n: number) => `00000000-0000-4000-8000-0000005e${String(n).padStart(4, '0')}`;
const pageId = (n: number) => `p_r${String(n).padStart(11, '0')}`;
const fileId = (n: number) => `f_r${String(n).padStart(15, '0')}`;

type Doc = { v: 2; kind: 'person'; name: string; line: string; things: string[] };
const doc = (name = 'A'): Doc => ({ v: 2, kind: 'person', name, line: '', things: [] });
type Draft = { rev: number; doc: Doc };
type Written = { ok: boolean; rev: number; refs: Record<string, number>; doc: Doc };

const ask = async <T>(tx: Transaction, call: string, values: unknown[]): Promise<T> =>
  (await tx.query<{ answer: T }>(`select (${call}) as answer`, values)).rows[0]?.answer as T;

/** One call in its own transaction, as this person or, with null, as nobody. */
const call = <T>(who: string | null, text: string, values: unknown[]): Promise<T> =>
  transaction(pool, (tx) => ask<T>(tx, text, values), { account: who });

const start = (who: string | null, owner: Buffer | null, id: string) =>
  call(who, 'studio.page_start($1, $2, $3, $4, null, null, null)', [id, owner, 'mine', doc()]);

const added = (ref: string) =>
  JSON.stringify([{ ref, who: 'hand', says: 'Added', ops: [], back: [] }]);

const refusals = (results: PromiseSettledResult<unknown>[]) =>
  results.flatMap((result) => (result.status === 'rejected' ? [errorCode(result.reason)] : []));

/** Lowers limits while `work` runs. */
async function withLimits(limits: Record<string, number>, work: () => Promise<void>) {
  const names = Object.keys(limits);
  const { rows } = await admin.query<Record<string, string>>('select * from studio.settings');
  const set = (values: Record<string, unknown>) =>
    admin.query(
      `update studio.settings set ${names.map((name, i) => `${name} = $${i + 1}`).join(', ')}`,
      names.map((name) => values[name]),
    );
  await set(limits);
  try {
    await work();
  } finally {
    await set(rows[0] ?? {});
  }
}

async function clean() {
  await admin.query("delete from auth.users where id::text like '%0000005e%'");
  await admin.query("delete from studio.pages where id like 'p\\_r00%'");
  await admin.query("delete from studio.files where id like 'f\\_r00%'");
  await admin.query("delete from studio.trash where path like 'studio/%'");
}

beforeAll(async () => {
  pool = new pg.Pool({
    connectionString: address,
    max: 40,
    application_name: 'studio-races-test',
  });
  admin = new pg.Client({ connectionString: address, application_name: 'studio-races-admin' });
  await admin.connect();
  await clean();
  for (let n = 1; n <= 6; n++) {
    await admin.query(
      'insert into auth.users (id, email, email_confirmed_at) values ($1, $2, now())',
      [person(n), `studio-race-${n}@races.test`],
    );
  }
});

afterAll(async () => {
  try {
    await clean();
  } finally {
    await pool.end();
    await admin.end();
  }
});

describe('writing to one page at the same moment', () => {
  it('20 writers who try again until they are the newest lose nothing, and a step sent twice counts once', async () => {
    const [id, owner] = [pageId(1), browser(1)];
    await start(null, owner, id);
    await Promise.all(
      Array.from({ length: 20 }, async (_, writer) => {
        for (let k = 0; k < 5; k++) {
          const ref = `w${writer}_${k}_x`;
          let at = await call<Draft>(null, 'studio.page_get($1, $2)', [id, owner]);
          for (;;) {
            const next = { ...at.doc, things: [...at.doc.things, ref] };
            const send = () =>
              call<Written>(null, 'studio.steps_write($1, $2, $3, $4, $5)', [
                id,
                owner,
                at.rev,
                next,
                added(ref),
              ]);
            const answers = k === 0 ? await Promise.all([send(), send()]) : [await send()];
            const refused = answers.find((answer) => !answer.ok);
            if (answers.some((answer) => answer.ok) || refused?.refs[ref]) break;
            at = refused as Written;
          }
        }
      }),
    );
    const end = await call<Draft>(null, 'studio.page_get($1, $2)', [id, owner]);
    expect(end.rev).toBe(100);
    expect(new Set(end.doc.things).size).toBe(100);
    expect(end.doc.things).toHaveLength(100);
    const { rows } = await admin.query(
      'select count(*)::int as steps, max(n)::int as last from studio.steps where page_id = $1',
      [id],
    );
    expect(rows).toEqual([{ steps: 100, last: 100 }]);
  });

  it('20 writers who hold the page need one pass each', async () => {
    const [id, owner] = [pageId(2), browser(2)];
    await start(null, owner, id);
    let passes = 0;
    await Promise.all(
      Array.from({ length: 20 }, async (_, writer) => {
        for (let k = 0; k < 5; k++) {
          const ref = `z${writer}_${k}_x`;
          const answer = await transaction(
            pool,
            async (tx) => {
              passes += 1;
              const at = await ask<Draft>(tx, 'studio.page_get($1, $2, true)', [id, owner]);
              return ask<Written>(tx, 'studio.steps_write($1, $2, $3, $4, $5)', [
                id,
                owner,
                at.rev,
                { ...at.doc, things: [...at.doc.things, ref] },
                added(ref),
              ]);
            },
            { account: null, lockTimeoutMs: 10_000 },
          );
          expect(answer.ok).toBe(true);
        }
      }),
    );
    const end = await call<Draft>(null, 'studio.page_get($1, $2)', [id, owner]);
    expect(end.rev).toBe(100);
    expect(new Set(end.doc.things).size).toBe(100);
    expect(passes).toBe(100);
  });
});

describe('the limits, when everybody asks at once', () => {
  const at20 = (one: (n: number) => Promise<unknown>) =>
    Promise.allSettled(Array.from({ length: 20 }, (_, n) => one(n)));

  it('20 drafts of one browser with 5 allowed: 5', async () => {
    await withLimits({ drafts_per_browser_max: 5 }, async () => {
      const results = await at20((n) => start(null, browser(3), pageId(100 + n)));
      expect(refusals(results)).toEqual(Array(15).fill('HZB01'));
    });
  });

  it('20 pages of one person with 5 allowed: 5', async () => {
    await withLimits({ pages_per_person_max: 5 }, async () => {
      const results = await at20((n) => start(person(1), browser(3), pageId(200 + n)));
      expect(refusals(results)).toEqual(Array(15).fill('HZB01'));
    });
  });

  it('20 files that wait for a page with 5 allowed: 5', async () => {
    await withLimits({ files_waiting_max: 5 }, async () => {
      const results = await at20((n) =>
        call(null, 'studio.file_add(null, $1, $2, $3, $4)', [browser(4), fileId(n), 'picture', 10]),
      );
      expect(refusals(results)).toEqual(Array(15).fill('HZB01'));
    });
  });

  it('ten files of 300 KB in one megabyte: three', async () => {
    await start(null, browser(5), pageId(300));
    await withLimits({ person_bytes_max: 1_048_576 }, async () => {
      const results = await Promise.allSettled(
        Array.from({ length: 10 }, (_, n) =>
          call(null, 'studio.file_add($1, $2, $3, $4, $5)', [
            pageId(300),
            browser(5),
            fileId(100 + n),
            'picture',
            300_000,
          ]),
        ),
      );
      expect(refusals(results)).toEqual(Array(7).fill('HZB01'));
    });
  });
});

describe('the same thing asked for at the same moment', () => {
  it('one page started ten times is one page', async () => {
    const results = await Promise.allSettled(
      Array.from({ length: 10 }, () => start(null, browser(6), pageId(400))),
    );
    expect(refusals(results)).toEqual([]);
  });

  it('ten callers who want twenty stills, three times over: each still is given to one of them', async () => {
    const names = Array.from({ length: 20 }, (_, n) => n.toString(16).padStart(32, 'e'));
    const given: string[] = [];
    for (let round = 0; round < 3; round++) {
      const answers = await Promise.all(
        Array.from({ length: 10 }, () =>
          call<{ make: string[] }>(null, 'studio.still_want($1, $2, $3, $4)', [
            pageId(400),
            browser(6),
            names,
            8,
          ]),
        ),
      );
      given.push(...answers.flatMap((answer) => answer.make));
    }
    expect([...given].sort()).toEqual([...names].sort());
  });

  it('eight removers of what lies in the trash: no object goes to two', async () => {
    await admin.query(
      "insert into studio.trash (path) select 'studio/race/' || g from generate_series(1, 100) g on conflict do nothing",
    );
    const answers = await Promise.all(
      Array.from({ length: 8 }, () =>
        call<{ paths: string[] }>(null, 'studio.trash_take($1)', [20]),
      ),
    );
    const paths = answers.flatMap((answer) => answer.paths);
    expect(paths.length).toBeGreaterThan(20);
    expect(new Set(paths).size).toBe(paths.length);
  });
});

describe('deleting a page while things arrive for it', () => {
  it('refuses with P0002 only, and leaves nothing behind', async () => {
    const [id, owner] = [pageId(500), browser(7)];
    await start(null, owner, id);
    const results = await Promise.allSettled([
      ...Array.from({ length: 10 }, (_, n) =>
        call(null, 'studio.file_add($1, $2, $3, $4, $5)', [
          id,
          owner,
          fileId(500 + n),
          'picture',
          10,
        ]),
      ),
      call(null, 'studio.page_delete($1, $2)', [id, owner]),
      call(null, 'studio.still_want($1, $2, $3, $4)', [id, owner, ['d'.repeat(32)], 8]),
    ]);
    expect(refusals(results).filter((code) => code !== 'P0002')).toEqual([]);
    const { rows } = await admin.query(
      `select (select count(*)::int from studio.pages where id = $1) as pages,
              (select count(*)::int from studio.files where id like 'f\\_r0000000000005%') as files,
              (select count(*)::int from studio.stills where page_id = $1) as stills`,
      [id],
    );
    expect(rows).toEqual([{ pages: 0, files: 0, stills: 0 }]);
  });
});
