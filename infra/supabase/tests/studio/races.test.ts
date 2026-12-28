import { createHash, randomUUID } from 'node:crypto';
import { errorCode, type Transaction, transaction } from '@hrizzup/db';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/**
 * The studio's calls at the same moment, on the real database (migrations/*_studio_drafts.sql, *_studio_live.sql): no change is
 * lost or doubled, no limit is passed by twenty at once, and a page that is deleted leaves nothing behind. Every call commits for real as the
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

/** Usernames of this run alone, so a run after a broken one finds them free. */
const run = randomUUID().slice(0, 8);
const names = { two: `race_two_${run}`, shared: `race_one_${run}`, five: `race_five_${run}` };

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
  // Names are held for a while after their account goes.
  await admin.query(
    "delete from identity.usernames where name = any ($1) and state = 'held' and account_id is null",
    [Object.values(names)],
  );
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

/**
 * Two things at the same moment, in an order no sleep decides: `first` runs its work and keeps its transaction open until a second
 * connection waits on a lock (or, where the second must pass it by, until the second has finished), then commits.
 */
async function whileHeld<T>(
  first: (client: pg.Client) => Promise<unknown>,
  second: () => Promise<T>,
): Promise<T> {
  const holder = new pg.Client({
    connectionString: address,
    application_name: 'studio-races-hold',
  });
  await holder.connect();
  try {
    await holder.query('begin');
    await first(holder);
    let isDone = false;
    const answer = second().finally(() => {
      isDone = true;
    });
    answer.catch(() => {});
    for (let waited = 0; waited < 500 && !isDone; waited++) {
      const { rows } = await admin.query<{ n: number }>(
        `select count(*)::int as n from pg_stat_activity
         where wait_event_type = 'Lock' and application_name like 'studio-races%'`,
      );
      if ((rows[0]?.n ?? 0) > 0) break;
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    await holder.query('commit');
    return await answer;
  } finally {
    await holder.end();
  }
}

/** The same call as the app makes it, inside an open transaction. */
async function asApp(client: pg.Client, who: string | null, text: string, values: unknown[]) {
  await client.query(
    `select set_config('role', 'hrizzup_app', true), set_config('request.jwt.claims', $1, true),
            set_config('request.jwt.claim.sub', $2, true)`,
    [JSON.stringify(who ? { sub: who, role: 'authenticated' } : { role: 'anon' }), who ?? ''],
  );
  return (await client.query(`select (${text}) as answer`, values)).rows[0].answer;
}

const picture = async (owner: Buffer, page: string | null, id: string) => {
  await call(null, 'studio.file_add($1, $2, $3, $4, $5)', [page, owner, id, 'picture', 300_000]);
  await call(null, 'studio.file_here($1, $2, $3, $4, $5, $6)', [
    page,
    owner,
    id,
    300_000,
    { wide: 10 },
    [`studio/${id}/320`],
  ]);
};
const showing = (id: string) => ({ ...doc(), things: [id] });
const placing = (id: string) =>
  JSON.stringify([
    {
      ref: `place_${id}`,
      who: 'hand',
      says: 'Placed a picture',
      ops: [{ do: 'set', at: 'things/0', to: id }],
      back: [],
    },
  ]);
const isThere = async (table: 'pages' | 'files', id: string) =>
  ((await admin.query(`select 1 from studio.${table} where id = $1`, [id])).rowCount ?? 0) > 0;

describe('what somebody is just using is never thrown away', () => {
  const quiet = (id: string) =>
    admin.query("update studio.pages set touched_at = now() - interval '40 days' where id = $1", [
      id,
    ]);
  /** The daily tidy as the schedule runs it, on a connection of its own. */
  const tidy = async () => {
    const client = new pg.Client({
      connectionString: address,
      application_name: 'studio-races-tidy',
    });
    await client.connect();
    try {
      await client.query('select studio._tidy()');
    } finally {
      await client.end();
    }
  };

  it('the tidy passes by a quiet draft that somebody keeps at that moment, and one that is being changed', async () => {
    const [kept, changed] = [pageId(600), pageId(601)];
    await start(null, browser(60), kept);
    await quiet(kept);
    await whileHeld(
      (client) => asApp(client, person(2), 'studio.page_keep($1)', [browser(60)]),
      tidy,
    );
    await start(null, browser(61), changed);
    await quiet(changed);
    await whileHeld(
      (client) =>
        asApp(client, null, 'studio.steps_write($1, $2, 0, $3, $4)', [
          changed,
          browser(61),
          doc('B'),
          added('late_x'),
        ]),
      tidy,
    );
    expect([await isThere('pages', kept), await isThere('pages', changed)]).toEqual([true, true]);
  });

  it('the tidy passes by a file from yesterday that a page is just taking', async () => {
    const id = fileId(610);
    await picture(browser(62), null, id);
    await admin.query(
      "update studio.files set created_at = now() - interval '2 days' where id = $1",
      [id],
    );
    await whileHeld(
      (client) =>
        asApp(client, null, 'studio.page_start($1, $2, $3, $4, null, null, null)', [
          pageId(610),
          browser(62),
          'mine',
          showing(id),
        ]),
      tidy,
    );
    expect(await isThere('files', id)).toBe(true);
  });

  it('a picture that another page is just taking stays when the first page is deleted', async () => {
    const [id, owner] = [fileId(620), browser(63)];
    await start(null, owner, pageId(620));
    await start(null, owner, pageId(621));
    await picture(owner, pageId(620), id);
    await whileHeld(
      (client) =>
        asApp(client, null, 'studio.steps_write($1, $2, 0, $3, $4)', [
          pageId(621),
          owner,
          showing(id),
          placing(id),
        ]),
      () => call(null, 'studio.page_delete($1, $2)', [pageId(620), owner]),
    );
    expect(await isThere('files', id)).toBe(true);
  });

  it('making room never takes the picture that a step is just bringing back', async () => {
    const [page, owner, old] = [pageId(630), browser(64), fileId(630)];
    await start(null, owner, page);
    await picture(owner, page, old);
    await admin.query(
      "update studio.files set created_at = now() - interval '3 hours' where id = $1",
      [old],
    );
    await withLimits({ person_bytes_max: 1_048_576 }, async () => {
      const answer = await whileHeld(
        (client) =>
          asApp(client, null, 'studio.steps_write($1, $2, 0, $3, $4)', [
            page,
            owner,
            showing(old),
            placing(old),
          ]),
        () =>
          Promise.allSettled([
            call(null, 'studio.file_add($1, $2, $3, $4, $5)', [
              page,
              owner,
              fileId(631),
              'picture',
              900_000,
            ]),
          ]),
      );
      expect(refusals(answer)).toEqual(['HZB01']);
    });
    expect(await isThere('files', old)).toBe(true);
  });
});

describe('what two pages of one person hold together', () => {
  it('two pictures placed at once where one fits: one comes, one is refused', async () => {
    const pages = [pageId(640), pageId(641)];
    const files = [fileId(640), fileId(641)];
    for (const [n, page] of pages.entries()) {
      await start(person(5), null, page);
      await call(null, 'studio.file_add(null, $1, $2, $3, $4)', [
        browser(640 + n),
        files[n],
        'picture',
        600_000,
      ]);
    }
    const place = (n: number) =>
      [
        'studio.steps_write($1, $2, 0, $3, $4)',
        [pages[n], browser(640 + n), showing(files[n] as string), placing(files[n] as string)],
      ] as const;
    await withLimits({ person_bytes_max: 1_048_576 }, async () => {
      const second = await whileHeld(
        (client) => asApp(client, person(5), place(0)[0], [...place(0)[1]]),
        () => Promise.allSettled([call(person(5), place(1)[0], [...place(1)[1]])]),
      );
      expect(refusals(second)).toEqual(['HZB01']);
    });
  });

  it('two pages with the same two pictures, deleted at once: both go, and so do the pictures', async () => {
    const [one, two] = [fileId(650), fileId(651)];
    const both = { ...doc(), things: [one, two] };
    await start(person(5), null, pageId(650));
    for (const id of [one, two]) {
      await call(person(5), 'studio.file_add($1, null, $2, $3, $4)', [
        pageId(650),
        id,
        'picture',
        10,
      ]);
    }
    await call(person(5), 'studio.page_start($1, null, $2, $3, null, null, null)', [
      pageId(651),
      'mine',
      both,
    ]);
    const results = await Promise.allSettled(
      [650, 651].map((n) => call(person(5), 'studio.page_delete($1, null)', [pageId(n)])),
    );
    expect(refusals(results)).toEqual([]);
    expect([await isThere('files', one), await isThere('files', two)]).toEqual([false, false]);
  });
});

describe('an example lends its pictures to everybody', () => {
  it('nobody who starts from it waits for a draft of somebody else that is just going', async () => {
    const id = fileId(660);
    await picture(browser(65), null, id);
    await admin.query("insert into studio.pages (id, sort, doc) values ($1, 'example', $2)", [
      pageId(660),
      showing(id),
    ]);
    await admin.query('insert into studio.page_files (page_id, file_id) values ($1, $2)', [
      pageId(660),
      id,
    ]);
    const begin = (n: number) =>
      [
        'studio.page_start($1, $2, $3, $4, null, $5, null)',
        [pageId(660 + n), browser(65 + n), 'mine', showing(id), pageId(660)],
      ] as const;
    await call(null, begin(1)[0], [...begin(1)[1]]);
    const holder = new pg.Client({ connectionString: address });
    await holder.connect();
    try {
      await holder.query('begin');
      await holder.query('delete from studio.pages where id = $1', [pageId(661)]);
      // While that transaction is open. Had the page to wait, this would never come back.
      const answer = await call<{ rev: number }>(null, begin(2)[0], [...begin(2)[1]]);
      expect(answer.rev).toBe(0);
      await holder.query('commit');
    } finally {
      await holder.end();
    }
    expect(await isThere('files', id)).toBe(true);
  });
});

describe('publishing at the same moment', () => {
  type Published = { ok: boolean; live: { v: number; rev: number; username: string } };
  const publish = (who: number, page: string, rev: number, name: string, request = randomUUID()) =>
    call<Published>(person(who), 'studio.page_publish($1, $2, null, $3, $4, false, null)', [
      request,
      page,
      rev,
      name,
    ]);
  const versionsOf = async (page: string) =>
    (await admin.query('select v from studio.versions where page_id = $1', [page])).rowCount;

  it('one press that arrives twice makes one version and gets one answer', async () => {
    const [page, request] = [pageId(800), randomUUID()];
    await start(person(2), null, page);
    const answers = await Promise.all([
      publish(2, page, 0, names.two, request),
      publish(2, page, 0, names.two, request),
    ]);
    expect(answers[0]).toEqual(answers[1]);
    expect(await versionsOf(page)).toBe(1);
  });

  it('two people and one free name: one has it, the other hears that it is taken', async () => {
    await start(person(3), null, pageId(810));
    await start(person(4), null, pageId(811));
    const results = await Promise.allSettled([
      publish(3, pageId(810), 0, names.shared),
      publish(4, pageId(811), 0, names.shared),
    ]);
    expect(refusals(results)).toEqual(['HZI01']);
  });

  it('two pages of one person at one new address: one stands there, the other asks', async () => {
    await start(person(5), null, pageId(820));
    await start(person(5), null, pageId(821));
    const results = await Promise.allSettled([
      publish(5, pageId(820), 0, names.five),
      publish(5, pageId(821), 0, names.five),
    ]);
    // It is their own address by then, so they are asked whether to replace what stands there; it isn't "taken".
    expect(refusals(results)).toEqual(['HZB03']);
    const { rowCount } = await admin.query('select 1 from studio.live where page_id = any ($1)', [
      [pageId(820), pageId(821)],
    ]);
    expect(rowCount).toBe(1);
  });

  it('what stands at the address is what was checked, whoever writes meanwhile', async () => {
    const page = pageId(800);
    const held = <T>(work: (tx: Transaction, at: Draft) => Promise<T>) =>
      transaction(
        pool,
        async (tx) => work(tx, await ask<Draft>(tx, 'studio.page_get($1, null, true)', [page])),
        { account: person(2) },
      );
    let isWriting = true;
    const writing = async () => {
      for (let n = 0; n < 30; n++) {
        await held((tx, at) =>
          ask(tx, 'studio.steps_write($1, null, $2, $3, $4)', [
            page,
            at.rev,
            doc(`Name ${at.rev + 1}`),
            added(`during_${n}`),
          ]),
        );
      }
      isWriting = false;
    };
    const checks: boolean[] = [];
    const publishing = async () => {
      while (isWriting) {
        const [name, answer] = await held(async (tx, at) => [
          at.doc.name,
          await ask<Published>(tx, 'studio.page_publish($1, $2, null, $3, $4, false, null)', [
            randomUUID(),
            page,
            at.rev,
            names.two,
          ]),
        ]);
        const { rows } = await admin.query<{ name: string }>(
          "select doc ->> 'name' as name from studio.versions where page_id = $1 and v = $2",
          [page, answer.live.v],
        );
        checks.push(answer.ok && rows[0]?.name === name);
      }
    };
    await Promise.all([writing(), publishing()]);
    expect(checks.length).toBeGreaterThan(3);
    expect(checks.every(Boolean)).toBe(true);
  });

  it('two screens that switch different things on one link: both count', async () => {
    const page = pageId(800);
    const { rows } = await admin.query<{ id: string }>(
      "select id from studio.links where page_id = $1 and sort = 'main'",
      [page],
    );
    await Promise.all(
      Array.from({ length: 12 }, (_, n) =>
        call(person(2), 'studio.link_set($1, null, $2, $3)', [
          page,
          rows[0]?.id,
          { hide: [`t_thing${n}`] },
        ]),
      ),
    );
    const { rows: after } = await admin.query<{ n: number }>(
      'select cardinality(hide) as n from studio.links where id = $1',
      [rows[0]?.id],
    );
    expect(after).toEqual([{ n: 12 }]);
  });
});

describe('a sign-in deleted the way Supabase Auth deletes it', () => {
  it('takes its pages, files and stills along, as the role that may do nothing here itself', async () => {
    const id = fileId(700);
    await start(person(6), null, pageId(700));
    await call(person(6), 'studio.file_add($1, null, $2, $3, $4)', [
      pageId(700),
      id,
      'picture',
      10,
    ]);
    await call(person(6), 'studio.file_here($1, null, $2, $3, $4, $5)', [
      pageId(700),
      id,
      10,
      {},
      [`studio/${id}/320`],
    ]);
    const url = new URL(address as string);
    url.username = 'supabase_auth_admin';
    const auth = new pg.Client({ connectionString: url.href });
    await auth.connect();
    try {
      await auth.query('delete from auth.users where id = $1', [person(6)]);
    } finally {
      await auth.end();
    }
    expect([await isThere('pages', pageId(700)), await isThere('files', id)]).toEqual([
      false,
      false,
    ]);
    const { rows } = await admin.query('select path from studio.trash where path = $1', [
      `studio/${id}/320`,
    ]);
    expect(rows).toHaveLength(1);
  });
});
