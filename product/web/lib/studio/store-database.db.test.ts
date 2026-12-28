import { randomBytes } from 'node:crypto';
import { clean, emptyPage, newId, type Op, type Page } from '@hrizzup/page';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DRAFT_COOKIE } from './handle.ts';
import { Refusal } from './refusal.ts';
import type { Me } from './store.ts';
import { databaseStore } from './store-database.ts';
import { browserOn, good, type StudioTested, studioInDatabase } from './testing.ts';

/**
 * What only the real store can show (docs/design/studio-database.md): whose a page is before and after signing in, the line for each
 * limit the database keeps, files, and the two connections an instance has. `calls.test.ts` and `draft.test.ts` run on it too, with
 * the same address (`testing.ts` has the command). Without `SOCIAL_DATABASE_URL` the file does not run: Quick checks have no database.
 */
const url = process.env.SOCIAL_DATABASE_URL;

const page = (name = 'Ada'): Page => clean(emptyPage('person', name));
const named = (to: string): Op => ({ do: 'set', at: 'name', to });
const step = (ops: Op[], says = 'Changed') => ({ ref: newId('step'), says, ops });
/** A browser nobody signed in to. */
const nobody = (): Me => ({ secret: randomBytes(32).toString('hex'), account: null });
const isOut = { hz_account: 'none' };
const refusalOf = async (work: Promise<unknown>) => {
  const error = await work.then(
    () => null,
    (thrown: unknown) => thrown,
  );
  if (!(error instanceof Refusal)) throw error ?? new Error('It was taken');
  expect(error.says).toMatch(/^[A-Z].*\.$/);
  return [error.why, error.says];
};

describe.skipIf(!url)('the store on the database', () => {
  let studio: StudioTested;
  let owner: pg.Pool;
  beforeAll(async () => {
    studio = await studioInDatabase(url as string);
    owner = new pg.Pool({ connectionString: url, max: 1 });
  });
  afterAll(async () => {
    await owner?.end();
    await studio?.away();
  });
  const setting = (name: string, value: number) =>
    owner.query(`update studio.settings set ${name} = $1`, [value]);

  it('lets a browser begin without signing in, and gives the draft to whoever signs in there', async () => {
    const out = browserOn(studio.set, isOut);
    const { id } = good(await out.call('page.start', { page: page() }));
    good(await out.call('steps.add', { id, base: 0, steps: [step([named('Ada L')])] }));
    expect(good(await out.call('page.get', { id }))).toMatchObject({ claimed: false, rev: 1 });
    const secret = out.jar.get(DRAFT_COOKIE) as string;
    const stranger = browserOn(studio.set, isOut);
    expect(await stranger.call('page.get', { id })).toMatchObject({ ok: false, why: 'not-yours' });

    // Whoever signs in there and opens it keeps it, on every machine of theirs.
    const ada = browserOn(studio.set, { [DRAFT_COOKIE]: secret, hz_account: 'ada' });
    expect(good(await ada.call('page.get', { id }))).toMatchObject({ claimed: true, rev: 1 });
    expect(good(await ada.call('page.mine', {})).pages).toMatchObject([{ id, claimed: true }]);

    const phone = browserOn(studio.set, { hz_account: 'ada' });
    const got = good(await phone.call('page.get', { id }));
    expect([got.page.name, got.claimed, got.steps.length]).toEqual(['Ada L', true, 1]);
    // The browser it came from opens it no more once its person signs out.
    expect(await out.call('page.get', { id })).toMatchObject({ ok: false, why: 'not-yours' });
    expect(good(await out.call('page.mine', {})).pages).toEqual([]);
    // The list of their pages keeps what the browser began since, too.
    const next = good(await out.call('page.start', { page: page('Bo') }));
    expect(good(await ada.call('page.mine', {})).pages.map((one) => one.id)).toEqual([next.id, id]);
    expect(good(await phone.call('page.get', { id: next.id })).claimed).toBe(true);
  });

  it('keeps the browser of a page and the words for each limit', async () => {
    const { store } = studio.set;
    const me = nobody();
    const begin = (one = page()) => {
      const id = newId('page');
      return store.pages.start(me, { id, page: one, started: null, sort: 'mine' }).then(() => id);
    };
    const { rows } = await owner.query('select * from studio.settings');
    const before = rows[0];
    const id = await begin();
    try {
      await setting('drafts_per_browser_max', 1);
      expect(await refusalOf(begin())).toEqual(['full', expect.stringContaining('sign in')]);
      await setting('drafts_per_browser_max', before.drafts_per_browser_max);
      await setting('drafts_per_hour_max', 1);
      expect((await refusalOf(begin()))[0]).toBe('slow-down');
      await setting('drafts_per_hour_max', before.drafts_per_hour_max);
      await setting('files_waiting_max', 1);
      const file = { id: newId('file'), page: null, sort: 'picture', bytes: 10 } as const;
      expect(await store.files.add(me, file)).toBe('coming');
      expect(await refusalOf(store.files.add(me, { ...file, id: newId('file') }))).toEqual([
        'full',
        expect.stringContaining('on their way'),
      ]);
      await setting('files_waiting_max', before.files_waiting_max);
      const big = { ...file, bytes: 21 * 1024 * 1024 };
      expect(await refusalOf(store.files.add(me, big))).toEqual([
        'full',
        'A file can weigh 20 MB.',
      ]);
      await setting('page_bytes_max', 65_536);
      const write = store.pages.hold(me, id, ({ write }) =>
        write({ ...page(), name: 'A'.repeat(70_000) }, [
          { ...step([]), by: { who: 'hand' }, back: [] },
        ]),
      );
      expect(await refusalOf(write)).toEqual(['full', expect.stringContaining('page is full')]);
    } finally {
      for (const name of [
        'drafts_per_browser_max',
        'drafts_per_hour_max',
        'files_waiting_max',
        'page_bytes_max',
      ]) {
        await setting(name, before[name]);
      }
    }
    // A letter Postgres can't keep, and a page that isn't there.
    const odd = store.pages.hold(me, id, ({ write }) =>
      write(page(), [{ ...step([], 'a\u0000b'), by: { who: 'hand' }, back: [] }]),
    );
    expect((await refusalOf(odd))[0]).toBe('shape');
    expect((await refusalOf(store.pages.get(me, newId('page'))))[0]).toBe('gone');
    expect((await store.pages.get(me, id)).rev).toBe(0);
  });

  it('knows a file from its first word to its facts, for its owner alone', async () => {
    const { store } = studio.set;
    const me = nobody();
    const other = nobody();
    const id = newId('page');
    await store.pages.start(me, { id, page: page(), started: null, sort: 'mine' });
    const file = newId('file');
    const at = { id: file, page: id };
    expect(await store.files.add(me, { ...at, sort: 'picture', bytes: 900 })).toBe('coming');
    expect(await store.files.known(me, [file])).toEqual({
      [file]: { id: file, sort: 'picture', state: 'coming', bytes: 900, facts: null },
    });
    expect(await store.files.known(other, [file, newId('file')])).toEqual({});
    expect((await store.pages.get(me, id)).files).toEqual({});

    const facts = {
      id: file,
      sort: 'picture',
      wide: 40,
      tall: 30,
      bytes: 1000,
      url: `/files/${file}`,
    } as const;
    const kept = await store.files.here(me, at, facts, [`studio/${file}/0`]);
    expect(kept).toEqual(facts);
    expect((await store.pages.get(me, id)).files).toEqual({ [file]: facts });
    expect(await store.files.add(me, { ...at, sort: 'picture', bytes: 900 })).toBe('here');
    expect((await refusalOf(store.files.here(other, at, facts, [])))[0]).toBe('not-yours');
    const taken = store.files.add(other, { id: file, page: null, sort: 'picture', bytes: 900 });
    expect((await refusalOf(taken))[0]).toBe('gone');

    // One given before there was a page, which stands nowhere on it yet, is that page's all the same.
    const early = newId('file');
    await store.files.add(me, { id: early, page: null, sort: 'sound', bytes: 10 });
    const next = newId('page');
    const row = { id: next, page: page(), started: null, sort: 'mine' } as const;
    await store.pages.start(me, { ...row, files: [early] });
    const heard = { id: early, sort: 'sound', seconds: 3, bytes: 10, url: '/a' } as const;
    await store.files.here(me, { id: early, page: next }, heard, [`studio/${early}/0`]);
    expect((await store.pages.get(me, next)).files).toEqual({ [early]: heard });
    // More than may be asked for at once.
    const many = Array.from({ length: 1100 }, () => newId('file'));
    expect(Object.keys(await store.files.known(me, [...many, early]))).toEqual([early]);
  });

  it('answers many at once with the two connections an instance has', async () => {
    const pool = new pg.Pool({ connectionString: url, max: 2 });
    try {
      const store = databaseStore(pool, { seen: async () => ({ screens: 1 }) });
      const me = nobody();
      const id = newId('page');
      await studio.set.store.pages.start(me, { id, page: page(), started: null, sort: 'mine' });
      const { addSteps } = await import('./steps.ts');
      const shelf = studio.set.shelf;
      const all = Array.from({ length: 24 }, (_, i) =>
        Promise.all([
          addSteps(store, me, id, 0, [step([named(`N${i}`)])], shelf),
          store.steps.since(me, id, 0),
          store.pages.list(me),
        ]),
      );
      await Promise.all(all);
      const { row, steps } = await store.pages.open(me, id, 100);
      expect([row.rev, new Set(steps.map((one) => one.ref)).size]).toEqual([24, 24]);
      expect(steps.map((one) => one.n)).toEqual(Array.from({ length: 24 }, (_, i) => i + 1));
    } finally {
      await pool.end();
    }
  });
});
