import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseBusyError, transaction as inTransaction } from '@hrizzup/db';
import { emptyPage, type Link, type Step, type Switches, shown } from '@hrizzup/page';
import { shelf } from '@hrizzup/shelf/all';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Digest } from './package.ts';
import { onStaging } from './testing.ts';

/**
 * The site's side of the gate, line by line of packages/brain/CHARTER.md (docs/brain/design.md, section 8, the lines marked W). The
 * database's side is in infra/supabase/tests/brain.test.sql, and one round trip through both in `brain.db.test.ts`.
 */

const digest = vi.fn();
const shows = vi.hoisted(() => vi.fn());
vi.mock('@hrizzup/page', async (original) => {
  const page = await original<typeof import('@hrizzup/page')>();
  return {
    ...page,
    shown: (...given: Parameters<typeof page.shown>) => {
      shows(...given);
      return page.shown(...given);
    },
  };
});
vi.mock('./package.ts', async (original) => ({
  ...(await original<typeof import('./package.ts')>()),
  digest: (...given: unknown[]) => digest(...given),
}));
const { forgetPage, forgetRemix, offerPage, offerRemix, remixDigest } = await import('./gate.ts');

const WHO = { id: '11111111-2222-4333-8444-555555555555', testAccount: false };
const MADE = { v: 1, life: ['music'], things: [] } as unknown as Digest;
const SECRET = 'a sentence only this person could have written';

const step = (n: number, by: Step['by'], more: Partial<Step> = {}): Step => ({
  n,
  ref: `s_${n}aaaa`,
  by,
  says: SECRET,
  ops: [{ do: 'set', at: 'line', to: SECRET }],
  back: [],
  at: '2026-12-27T10:00:00.000Z',
  ...more,
});

const VERSION = { ...emptyPage('person', 'Ada'), line: SECRET };
type Main = Switches & Pick<Link, 'off' | 'ends'>;
const MAIN: Main = { show: [], hide: [], news: 'show' };

/** As lane A has it: the whole published page, its main link as the store holds it, real steps, the real shelf. */
const published = () => ({
  who: WHO,
  sort: 'mine' as const,
  id: 'p_aaaaaaaa',
  version: VERSION,
  link: MAIN,
  steps: [
    step(1, { who: 'code', name: 'idea' }),
    step(2, { who: 'hand' }),
    step(3, { who: 'hand' }, { undoes: 2 }),
  ],
  shelf,
  place: 'visitor-hash',
  learn: true,
});

/** A transaction that writes down what it is asked, and answers, or fails, as told. The brain forgets whatever it is asked to. */
function transaction(
  answers: (text: string) => unknown = (text) =>
    text.includes('forget') ? { gone: true } : { in: true },
) {
  const asked: { text: string; values?: unknown[] }[] = [];
  const query = vi.fn(async (text: string, values?: unknown[]) => {
    asked.push({ text, ...(values ? { values } : {}) });
    const answer = answers(text);
    if (answer instanceof Error) throw answer;
    return { rows: [{ answer }] };
  });
  return { tx: { query } as never, asked, texts: () => asked.map((one) => one.text) };
}

const spoken = () =>
  (['log', 'info', 'warn', 'error', 'debug'] as const).map((name) =>
    vi.spyOn(console, name).mockImplementation(() => {}),
  );

beforeEach(() => {
  onStaging(vi.stubEnv);
  digest.mockReset().mockReturnValue(MADE);
  shows.mockClear();
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const ROOT = new URL('../../', import.meta.url);
const sources = ['app', 'components', 'lib', 'scripts', 'e2e'].flatMap((folder) =>
  readdirSync(new URL(folder, ROOT), { recursive: true, encoding: 'utf8' })
    .filter((file) => /\.tsx?$/.test(file) && !/\.test\.ts$/.test(file))
    .map((file) => `${folder}/${file}`),
);
const naming = (what: RegExp) =>
  sources.filter((file) => what.test(readFileSync(new URL(file, ROOT), 'utf8')));

describe('the brain’s gate, on the site', () => {
  it('2.5 only publishing and a remix’s yes call offer', () => {
    // Whoever publishes, and whoever says yes to a remix, adds their one file here, and nobody else ever does: not what is looked
    // at, tapped or visited, not messages, not meetings.
    const PUBLISHES: string[] = [];
    const SAYS_YES: string[] = [];
    expect(sources.length).toBeGreaterThan(200);
    expect(naming(/"?\bbrain"?\s*\.\s*"?(offer|forget)\b/)).toEqual(['lib/brain/gate.ts']);
    const others = (what: RegExp) => naming(what).filter((file) => file !== 'lib/brain/gate.ts');
    expect(others(/\btellBrain\b/)).toEqual(PUBLISHES);
    expect(others(/\bofferPage\b/)).toEqual([]);
    expect(others(/\bofferRemix\b/)).toEqual(SAYS_YES);
  });

  it('4.1 offers nothing of drafts, unkept gifts, examples, test accounts and previews', async () => {
    // A draft has no way in: only a transaction that publishes calls the gate (2.5).
    const { tx, asked } = transaction();
    await offerPage(tx, { ...published(), sort: 'gift' });
    await offerPage(tx, { ...published(), sort: 'example' });
    await offerPage(tx, { ...published(), who: { ...WHO, testAccount: true } });
    expect(remixDigest({ ...published(), sort: 'gift', only: ['t_one'] })).toBeNull();
    await offerRemix(tx, { id: 'r_one', maker: WHO.id, digest: null });
    expect(asked).toEqual([]);

    // Not on a preview and not on this Mac: what staging knew of the page goes instead, for it may hold what was just hidden here.
    for (const [vercel, environment] of [
      ['1', 'preview'],
      ['1', 'production'],
      ['', ''],
    ] as const) {
      vi.stubEnv('VERCEL', vercel);
      vi.stubEnv('VERCEL_TARGET_ENV', environment);
      const there = transaction();
      await offerRemix(there.tx, { id: 'r_one', maker: WHO.id, digest: MADE });
      await offerPage(there.tx, published());
      expect(there.texts(), environment).toEqual(['select brain.forget($1) as answer']);
    }
    expect(digest).not.toHaveBeenCalled();

    onStaging(vi.stubEnv);
    await offerPage(tx, published());
    expect(asked).toHaveLength(2);
  });

  it('4.4 publishing ignores the answer, and never hears of it', async () => {
    const said = spoken();
    const answers = [
      { in: true },
      ...['who', 'off', 'shape', 'few', 'quick', 'flood', 'error'].map((why) => ({
        in: false,
        why,
      })),
      undefined,
    ];
    for (const answer of answers) {
      expect(await offerPage(transaction(() => answer).tx, published())).toBeUndefined();
    }
    // Every call may fail, the savepoint's own too.
    for (const failing of ['offer', 'savepoint', '']) {
      const { tx } = transaction((text) =>
        text.includes(failing) ? new Error(SECRET) : { in: true },
      );
      await expect(offerPage(tx, published())).resolves.toBeUndefined();
    }
    for (const one of said) expect(one).not.toHaveBeenCalled();
  });

  it('7.3 the switch forgets at once, on a preview too, and is told when that fails', async () => {
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('VERCEL_TARGET_ENV', 'preview');
    const { tx, asked } = transaction();
    await forgetPage(tx, 'p_aaaaaaaa');
    await forgetRemix(tx, 'r_one');
    expect(asked).toEqual([
      { text: 'select brain.forget($1) as answer', values: ['p_aaaaaaaa'] },
      { text: 'select brain.forget($1) as answer', values: ['r_one'] },
    ]);
    // Swallowed, it would leave a record that somebody said no to. Thrown, the whole change is tried again.
    const busy = Object.assign(new Error('lock timeout'), { code: '55P03' });
    await expect(forgetPage(transaction(() => busy).tx, 'p_aaaaaaaa')).rejects.toBe(busy);
  });

  it('7.3 "ask again" is a failure of the change, which is tried again and then told', async () => {
    // The database answers {gone: false} when the store was too busy to take the record out and to write that it has to go.
    for (const answer of [{ gone: false }, {}, null, undefined]) {
      await expect(forgetPage(transaction(() => answer).tx, 'p_aaaaaaaa')).rejects.toMatchObject({
        code: '55P03',
      });
    }
    const forgot = (answers: unknown[]) => {
      let attempts = 0;
      const query = async (text: string) => {
        if (text.includes('brain.forget')) attempts += 1;
        return { rows: [{ answer: answers[Math.min(attempts, answers.length) - 1] }] };
      };
      const pool = { connect: async () => ({ query, release: () => {} }) };
      return {
        attempts: () => attempts,
        run: () =>
          inTransaction(pool as never, (tx) => forgetPage(tx, 'p_aaaaaaaa'), { account: null }),
      };
    };
    const once = forgot([{ gone: false }, { gone: true }]);
    await expect(once.run()).resolves.toBeUndefined();
    expect(once.attempts()).toBe(2);
    const never = forgot([{ gone: false }]);
    await expect(never.run()).rejects.toBeInstanceOf(DatabaseBusyError);
    expect(never.attempts()).toBe(3);
  });

  it('7.3 a closed main link, or "Don’t learn from my page", forgets the page instead of offering it', async () => {
    const closed = [
      { learn: false },
      { link: { ...MAIN, off: true } },
      { link: { ...MAIN, ends: '2020-01-01T00:00:00Z' } },
    ];
    for (const how of closed) {
      const { tx, asked } = transaction();
      await offerPage(tx, { ...published(), ...how });
      expect(asked).toEqual([
        { text: 'select brain.forget($1) as answer', values: ['p_aaaaaaaa'] },
      ]);
    }
    expect(digest).not.toHaveBeenCalled();
    // On a preview, which offers nothing, a person's "no" still holds on staging's database.
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('VERCEL_TARGET_ENV', 'preview');
    const { tx, asked } = transaction();
    await offerPage(tx, { ...published(), learn: false });
    expect(asked.map((one) => one.text)).toEqual(['select brain.forget($1) as answer']);
    // It must not be swallowed here: the change that closed the link is tried again.
    const stuck = transaction(() => ({ gone: false }));
    await expect(offerPage(stuck.tx, { ...published(), learn: false })).rejects.toMatchObject({
      code: '55P03',
    });
    // An open main link and a willing owner is an offer, and no forgetting.
    onStaging(vi.stubEnv);
    const open = transaction();
    await offerPage(open.tx, { ...published(), link: { ...MAIN, ends: '2999-01-01T00:00:00Z' } });
    expect(open.texts().some((text) => text.includes('brain.offer'))).toBe(true);
    expect(open.texts().some((text) => text.includes('brain.forget'))).toBe(false);
  });

  it('7.3 the same goes for a page that isn’t somebody’s own: nothing is asked, in either direction', async () => {
    const { tx, asked } = transaction();
    for (const how of [{ sort: 'gift' as const }, { who: { ...WHO, testAccount: true } }]) {
      await offerPage(tx, { ...published(), ...how, learn: false });
      await offerPage(tx, { ...published(), ...how, link: { ...MAIN, off: true } });
    }
    expect(asked).toEqual([]);
  });
});

describe('what the gate hands on', () => {
  it('is the digest alone, inside a savepoint, with whose it is and where it came from', async () => {
    const { tx, asked } = transaction();
    await offerPage(tx, published());
    expect(asked).toEqual([
      { text: 'savepoint brain' },
      {
        text: 'select brain.offer($1, $2::uuid, $3, $4::jsonb, $5)',
        values: ['page', WHO.id, 'p_aaaaaaaa', JSON.stringify(MADE), 'visitor-hash'],
      },
    ]);
    expect(JSON.stringify(asked)).not.toContain(SECRET);
  });

  it('gives the digest the page as its main link shows it, the whole page beside it, and every step as it was made', async () => {
    const hidden: Main = { ...MAIN, hide: ['prices'] };
    await offerPage(transaction().tx, { ...published(), link: hidden });
    const [page, how] = digest.mock.calls[0] ?? [];
    expect(page).toEqual(shown(VERSION, hidden, shelf));
    expect(how).toEqual({
      whole: VERSION,
      off: ['prices'],
      mine: 0,
      shelf,
      steps: published().steps,
    });
    expect(shows).toHaveBeenNthCalledWith(1, VERSION, hidden, shelf);
  });

  it('is an empty digest when the page can’t be read, so what was known of it goes', async () => {
    digest.mockImplementation(() => {
      throw new Error(SECRET);
    });
    const said = spoken();
    const { tx, asked } = transaction();
    await offerPage(tx, published());
    expect(asked[1]?.values).toEqual(['page', WHO.id, 'p_aaaaaaaa', '{}', 'visitor-hash']);
    for (const one of said) expect(one).not.toHaveBeenCalled();
  });

  it('goes back to the savepoint when the call fails, so the publish still commits', async () => {
    const { tx, texts } = transaction((text) => (text.includes('offer') ? new Error('no') : null));
    await offerPage(tx, published());
    expect(texts()).toEqual([
      'savepoint brain',
      'select brain.offer($1, $2::uuid, $3, $4::jsonb, $5)',
      'rollback to savepoint brain',
    ]);
  });

  it('is, for a remix, the digest made when its maker offered it, in the maker’s name', async () => {
    const made = remixDigest({ ...published(), only: ['t_one'] });
    expect(made).toEqual(MADE);
    expect(digest.mock.calls[0]?.[1]).toMatchObject({ only: ['t_one'], whole: VERSION });
    // Whoever said "Don't learn from my page" is not learnt from in a remix either.
    expect(remixDigest({ ...published(), learn: false, only: ['t_one'] })).toBeNull();
    expect(digest).toHaveBeenCalledTimes(1);
    const { tx, asked } = transaction();
    await offerRemix(tx, { id: 'r_one', maker: WHO.id, digest: made });
    expect(asked[1]?.values).toEqual(['remix', WHO.id, 'r_one', JSON.stringify(MADE), null]);
  });
});
