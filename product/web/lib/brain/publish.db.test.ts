import { randomUUID } from 'node:crypto';
import { transaction } from '@hrizzup/db';
import { apply, clean, emptyPage, newId, type Page, shown, showsOf } from '@hrizzup/page';
import { shelf } from '@hrizzup/shelf/all';
import pg from 'pg';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { localDatabaseOrThrow } from '@/lib/social/local-database.ts';
import type { Me } from '@/lib/studio/store.ts';
import { databaseStore } from '@/lib/studio/store-database.ts';
import {
  type Carry,
  Diary,
  HAND,
  type Written,
} from '../../../packages/brain/src/fixtures/diary.ts';
import { Maker } from '../../../packages/brain/src/panel/panel.ts';
import { tellBrain } from './gate.ts';
import { digest, type PageLike } from './package.ts';
import { onStaging } from './testing.ts';

/**
 * What the brain keeps of a page that is really published: the builder's own store and the database's own calls, with nothing put in
 * their place. Like `brain.db.test.ts` it runs inside one transaction that is rolled back, and only with `SOCIAL_DATABASE_URL` (the
 * command stands there).
 */

const url = process.env.SOCIAL_DATABASE_URL;
const ME: Me = { secret: null, account: randomUUID() };
const MAIN = { show: [], hide: [], news: 'show' } as const;

let client: pg.Client;
const query = (text: string, values?: unknown[]) => {
  if (text === 'begin') return client.query('reset role; savepoint work');
  if (text === 'commit') return client.query('release savepoint work');
  if (text === 'rollback') return client.query('rollback to savepoint work');
  return client.query(text, values);
};
const pool = { connect: async () => ({ query, release: () => {} }) } as never;
const store = databaseStore(pool);
const asOwner = async (text: string, values: unknown[] = []) => {
  await client.query('reset role');
  return (await client.query(text, values)).rows;
};

const tell = (id: string, testAccount = false) =>
  transaction(
    pool,
    (tx) =>
      tellBrain(tx, {
        id,
        owner: null,
        who: { id: ME.account as string, testAccount },
        place: null,
        shelf,
      }),
    { account: ME.account },
  );
/** What the brain holds of a page, or nothing. It knows a page by a salted name only. */
const known = async (id: string) => {
  const call = "select digest from brain.records where thing = brain._salted('thing:' || $1)";
  return (await asOwner(call, [id]))[0]?.digest;
};
const refused = () => asOwner('select why from brain.refusals');

/** A diary's page, whole, as the store keeps one. */
const asKept = (page: PageLike): Page =>
  clean({ ...emptyPage('person', 'Ina'), ...(page as object) });

/** A person's page, made by hand over an hour: words, a picture and a list with days. */
function worked() {
  const make = new Maker('pub', { kind: 'person', name: 'Ina', facts: {} });
  const nights = make.list('Nights', [
    ['The cellar', { when: '2027-02-01' }],
    ['The boat', { when: '2027-03-01' }],
    ['The attic', { when: '2027-04-01' }],
  ]);
  make.band({}, ['own/title', { text: 'Ina plays at night' }], ['own/words', { text: 'Late.' }]);
  make.band({ way: 'side' }, ['own/list', nights], ['own/words', { text: 'Bring a chair.' }]);
  const diary = new Diary(make.page, apply as unknown as Carry);
  const [title, words, list, chair] = make.page.things;
  const side = make.page.bands[1];
  if (!(title && words && list && chair && side)) throw new Error('the page has other things');
  diary.do(HAND, [{ do: 'set', at: `things/${words.id}/fill/text`, to: 'Late, and loud.' }]);
  diary.do(HAND, [{ do: 'set', at: `bands/${side.id}/way`, to: 'strip' }]);
  diary.do(HAND, [{ do: 'set', at: `things/${chair.id}/fill/text`, to: 'Bring two chairs.' }]);
  diary.do(HAND, [{ do: 'set', at: `things/${title.id}/fill/text`, to: 'Ina plays all night' }]);
  const made = { id: 't_pub00099', band: side.id, is: 'own/words', ver: 1, look: {} };
  const late = {
    do: 'add',
    in: 'things',
    one: { ...made, fill: { text: 'Until four.' } },
  } as const;
  diary.do(HAND, [late]);
  return { diary, chair: chair.id };
}

/** Writes what a diary holds from a step on, as the builder does. */
async function write(id: string, { page, steps }: Diary<PageLike>, from = 0) {
  await store.pages.hold(ME, id, ({ write: put }) =>
    put(
      asKept(page),
      steps.slice(from).map(({ by, says, ops, back }: Written) => ({
        ref: newId('step'),
        by,
        says,
        ops: ops as never,
        back: back as never,
      })),
    ),
  );
  // One step a minute, as the diary has it: everything here happens in one second.
  await asOwner(
    `update studio.steps set at = '2027-01-01T12:00:00Z'::timestamptz + n * interval '1 minute' where page_id = $1`,
    [id],
  );
}
async function published() {
  const { diary, chair } = worked();
  const id = newId('page');
  const page = emptyPage('person', 'Ina');
  await store.pages.start(ME, { id, page, started: null, sort: 'mine' });
  await write(id, diary);
  const name = `ina${id
    .slice(2, 10)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')}`;
  const what = { rev: diary.steps.length, name, replace: false, says: 'First' };
  expect(await store.versions.publish(ME, id, what)).toMatchObject({ live: { v: 1, off: false } });
  return { id, name, diary, chair };
}
/** What the digest of this page is, made here from what the test holds: `own` and `minutes` are for the gate's eyes only. */
function madeHere({ page, steps }: Diary<PageLike>, hide: string[] = []) {
  const version = asKept(page);
  const link = { ...MAIN, hide };
  const off = showsOf(link, version);
  const seen = shown(version, link, shelf);
  const {
    own: _,
    minutes: __,
    ...kept
  } = digest(seen, {
    whole: version,
    off,
    steps,
    mine: 0,
    shelf,
  });
  return kept;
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
  await client.query('begin');
  await client.query("set local lock_timeout = '5s'");
  await client.query('delete from brain.records');
  await client.query('update brain.settings set is_on = true, held = null, run = null');
  await client.query(
    'insert into auth.users (id, email, email_confirmed_at) values ($1, $2, now())',
    [ME.account, `${ME.account}@brain.test`],
  );
});
afterEach(async () => {
  if (url) await client.query('rollback');
  vi.unstubAllEnvs();
});

describe.skipIf(!url)('a page that is really published', () => {
  it('is learnt from as its main link shows it, by the steps that led to what is live', async () => {
    const { id, name, diary, chair } = await published();
    await tell(id);
    expect(await refused()).toEqual([]);
    expect(await known(id)).toEqual(madeHere(diary));

    // What is changed in the draft is nobody's business until it is published.
    const live = JSON.stringify(await known(id));
    const before = diary.steps.length;
    diary.do(HAND, [{ do: 'drop', in: 'things', id: chair }]);
    await write(id, diary, before);
    await tell(id);
    expect(JSON.stringify(await known(id))).toBe(live);

    const more = { rev: diary.steps.length, name, replace: false, says: 'Again' };
    expect(await store.versions.publish(ME, id, more)).toMatchObject({ live: { v: 2 } });
    await tell(id);
    expect(await known(id)).toEqual(madeHere(diary));
    expect(JSON.stringify(await known(id))).not.toBe(live);
  });

  it('is known without what its main link hides, and is forgotten when that link closes', async () => {
    const { id, diary, chair } = await published();
    const { links } = await store.links.list(ME, id);
    const main = links.find((one) => one.sort === 'main')?.id as string;
    await tell(id);
    const whole = await known(id);

    await store.links.set(ME, id, main, { hide: [chair] });
    await tell(id);
    expect(await known(id)).toEqual(madeHere(diary, [chair]));
    expect(await known(id)).not.toEqual(whole);

    await store.links.set(ME, id, main, { off: true });
    await tell(id);
    expect(await known(id)).toBeUndefined();
  });

  it('is forgotten when it is taken off, or when its owner says so, and known again after', async () => {
    const { id } = await published();
    const learns = (learn: boolean) =>
      transaction(
        pool,
        (tx) =>
          tx.query('select studio.page_beside($1, null, $2)', [id, JSON.stringify({ learn })]),
        { account: ME.account },
      );
    await tell(id);
    for (const [no, yes] of [
      [() => store.versions.hide(ME, id, true), () => store.versions.hide(ME, id, false)],
      [() => learns(false), () => learns(true)],
    ] as const) {
      await no();
      await tell(id);
      expect(await known(id)).toBeUndefined();
      await yes();
      await tell(id);
      expect(await known(id)).toBeDefined();
    }
    // An account of our own checks teaches nothing.
    await asOwner('delete from brain.records');
    await tell(id, true);
    expect(await known(id)).toBeUndefined();
  });

  it('is forgotten when it can’t be read, and the change it belongs to still stands', async () => {
    const { id } = await published();
    await tell(id);
    expect(await known(id)).toBeDefined();
    await asOwner(
      'alter function studio.steps_list(text, bytea, bigint, integer, boolean) rename to gone',
    );
    await tell(id);
    expect(await known(id)).toBeUndefined();
  });
});
