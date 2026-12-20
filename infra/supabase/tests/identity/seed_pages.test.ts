import { randomUUID } from 'node:crypto';
import { transaction } from '@hrizzup/db';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { pageFiles } from '../../../../product/web/scripts/pages/index.ts';
import { pim } from '../../../../product/web/scripts/pages/pim.ts';
import type { PageFile } from '../../../../product/web/scripts/pages/types.ts';
import { SeedFailed, seedPages } from '../../../../product/web/scripts/seed/core.ts';

/**
 * The seed's own work on a fresh database (docs/design/pages.md, section 10, T14): `product/web/scripts/seed/core.ts` as the
 * Staging workflow runs it, with the three real page files. The three files publish, `public_page` finds every link of every file
 * with the file's elements in its order, a second run rebuilds and republishes (the 250-element page included, at the database's
 * limit), a copy of `pim` with one element hidden publishes without it (`set_shown` and the read-back that skips hidden elements,
 * which no page file reaches), and a file whose name another account holds fails without writing a thing.
 *
 * Every call goes through `@hrizzup/db`'s `transaction()`, as the app's role with the claims set, the way the seed runs on
 * staging. The sign-ins this makes are deleted at the end, and with them every account they made (the backstop trigger).
 *
 * It runs inside `@hrizzup/database#test:db`, after the pgTAP tests, on the same database; files run one after another
 * (vitest.config.ts), so nothing else uses it meanwhile.
 */

const address = process.env.TEST_DATABASE_URL;
if (!address) {
  throw new Error('Run these through `infra/slots/slot db test` (or `pnpm test:db`)');
}

let pool: pg.Pool;
let admin: pg.Client;
const signIns: string[] = [];

/** Makes a confirmed sign-in, as Supabase Auth would (the test is the owner, which may write `auth.users`). */
async function signIn(label: string): Promise<string> {
  const id = randomUUID();
  await admin.query(
    'insert into auth.users (id, email, email_confirmed_at) values ($1, $2, now())',
    [id, `${label}-${id}@seed-pages.test`],
  );
  signIns.push(id);
  return id;
}

type Visible = {
  found: boolean;
  elements?: Array<{ element: string; id: string }>;
  version?: { number: number };
};

/** What a visitor sees at an address, from the owner's connection (anyone may ask `public_page`). */
async function visible(name: string, link: string | null): Promise<Visible> {
  const { rows } = await admin.query<{ answer: Visible }>(
    'select identity.public_page($1, $2) as answer',
    [name, link],
  );
  return rows[0]?.answer as Visible;
}

/** The count of rows of the page's elements that are not removed, and of the removed ones, from the owner's connection. */
async function elementRows(name: string): Promise<{ live: number; removed: number }> {
  const { rows } = await admin.query<{ live: number; removed: number }>(
    `select count(*) filter (where e.removed_at is null)::int as live,
            count(*) filter (where e.removed_at is not null)::int as removed
     from identity.page_elements e
     join identity.pages p on p.id = e.page_id
     join identity.usernames u on u.account_id = p.account_id and u.state = 'current'
     where u.name = $1`,
    [name],
  );
  return rows[0] as { live: number; removed: number };
}

/** Names this run made, whose holds the deleted accounts leave behind (a name is held for a while after its account goes). */
const names: string[] = [...pageFiles.map((file) => file.username)];

const lines: string[] = [];
const log = (line: string) => lines.push(line);

beforeAll(async () => {
  pool = new pg.Pool({ connectionString: address, max: 4, application_name: 'seed-pages-test' });
  admin = new pg.Client({ connectionString: address, application_name: 'seed-pages-admin' });
  await admin.connect();
});

afterAll(async () => {
  try {
    if (signIns.length > 0) {
      // Deleting a sign-in deletes every account it owned: the backstop (data model, section 4.3).
      await admin.query('delete from auth.users where id = any($1::uuid[])', [signIns]);
      // The held names go too, so a database that is not rebuilt between runs (a local one) can run this again.
      await admin.query(
        "delete from identity.usernames where name = any($1::text[]) and state = 'held' and account_id is null",
        [names],
      );
    }
  } finally {
    await admin.end();
    await pool.end();
  }
});

describe('the seed on a fresh database', () => {
  let seedUser: string;

  it('publishes the three files, and a visitor finds every link with the file elements in order', async () => {
    seedUser = await signIn('seed');
    lines.length = 0;
    const seeded = await seedPages(pool, seedUser, log);
    expect(seeded.map((page) => page.username)).toEqual([
      'pim',
      'roundabout_radio',
      'elements_250',
    ]);
    expect(lines).toEqual([
      'pim: published version 1 (8 elements, 1 links)',
      'roundabout_radio: published version 1 (6 elements, 2 links)',
      'elements_250: published version 1 (250 elements, 1 links)',
    ]);
    for (const file of pageFiles) {
      for (const link of file.links) {
        const seen = await visible(file.username, link.slug);
        expect(seen.found, `${file.username} ${link.slug ?? '(root)'}`).toBe(true);
        const want = link.elements.map((name) => file.elements[name]?.element);
        expect(seen.elements?.map((element) => element.element)).toEqual(want);
      }
    }
    // The root of a business that has a second link lists it, and the unlisted page is found all the same.
    expect((await visible('elements_250', null)).elements).toHaveLength(250);
  });

  it('rebuilds and republishes on a second run, the 250-element page included, with no element left over', async () => {
    lines.length = 0;
    const seeded = await seedPages(pool, seedUser, log);
    expect(seeded.map((page) => page.version)).toEqual([2, 2, 2]);
    for (const file of pageFiles) {
      for (const link of file.links) {
        const seen = await visible(file.username, link.slug);
        expect(seen.found).toBe(true);
        expect(seen.version?.number).toBe(2);
        expect(seen.elements?.map((element) => element.element)).toEqual(
          link.elements.map((name) => file.elements[name]?.element),
        );
      }
      // The publish deleted what the clean-up removed: only the file's own elements remain.
      expect(await elementRows(file.username)).toEqual({
        live: Object.keys(file.elements).length,
        removed: 0,
      });
    }
  });

  it('fails a file whose name another account holds, and writes nothing for it', async () => {
    const other = await signIn('holder');
    const taken = `taken${randomUUID().replaceAll('-', '').slice(0, 12)}`;
    names.push(taken);
    await transaction(
      pool,
      (tx) =>
        tx.query('select identity.create_account($1, $2, $3, $4)', [
          randomUUID(),
          'business',
          taken,
          'Holds the name',
        ]),
      { account: other },
    );
    const before = await visible(taken, null);
    const another = await signIn('seed-refused');
    lines.length = 0;
    await expect(seedPages(pool, another, log, [{ ...pim, username: taken }])).rejects.toThrow(
      new SeedFailed(`${taken} is taken or held on staging: choose another name in its page file`),
    );
    expect(lines).toEqual([]);
    // The sign-in that was refused has no account, and the holder's page is as it was.
    const mine = await transaction(
      pool,
      (tx) =>
        tx.query<{ answer: { accounts: unknown[] } }>('select identity.my_accounts() as answer'),
      { account: another },
    );
    expect(mine.rows[0]?.answer.accounts).toEqual([]);
    expect(await visible(taken, null)).toEqual(before);
  });

  it('leaves a hidden element off the published page and keeps the others in their order', async () => {
    const hider = await signIn('seed-hidden');
    const name = `hidden${randomUUID().replaceAll('-', '').slice(0, 12)}`;
    names.push(name);
    const headings = pim.elements.headings;
    if (!headings) throw new Error("pim's `headings` element is gone: choose another to hide");
    const file: PageFile = {
      ...pim,
      username: name,
      elements: { ...pim.elements, headings: { ...headings, shown: false } },
    };
    const root = file.links[0];
    expect(root?.elements).toContain('headings');
    const want = (root?.elements ?? [])
      .filter((key) => key !== 'headings')
      .map((key) => file.elements[key]?.element);
    expect(want).toHaveLength(7);

    lines.length = 0;
    const seeded = await seedPages(pool, hider, log, [file]);
    expect(seeded.map((page) => page.username)).toEqual([name]);
    expect(lines).toEqual([`${name}: published version 1 (8 elements, 1 links)`]);

    // A visitor sees seven: the hidden one is left out and the rest keep the file's order.
    const seen = await visible(name, null);
    expect(seen.found).toBe(true);
    expect(seen.elements?.map((element) => element.element)).toEqual(want);
    expect(seen.elements?.map((element) => element.element)).not.toContain(headings.element);
    // The draft keeps all eight, with the one hidden: `set_shown` ran for real.
    expect(await elementRows(name)).toEqual({ live: 8, removed: 0 });
    const hidden = await admin.query<{ element_key: string }>(
      `select e.element_key
       from identity.page_elements e
       join identity.pages p on p.id = e.page_id
       join identity.usernames u on u.account_id = p.account_id and u.state = 'current'
       where u.name = $1 and e.removed_at is null and not e.shown`,
      [name],
    );
    expect(hidden.rows.map((row) => row.element_key)).toEqual([headings.element]);
  });

  it('writes nothing when a file breaks a rule', async () => {
    const another = await signIn('seed-rules');
    const broken = {
      ...pim,
      username: `bad${randomUUID().replaceAll('-', '').slice(0, 10)}`,
      displayName: 'Two\nlines',
    };
    await expect(seedPages(pool, another, log, [broken])).rejects.toThrow(/breaks a rule/);
    const mine = await transaction(
      pool,
      (tx) =>
        tx.query<{ answer: { accounts: unknown[] } }>('select identity.my_accounts() as answer'),
      { account: another },
    );
    expect(mine.rows[0]?.answer.accounts).toEqual([]);
  });
});
