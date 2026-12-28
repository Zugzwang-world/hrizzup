import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { learntSchema, resetCache } from './cache.ts';
import type { Live } from './live.ts';
import { NOTHING_LEARNT } from './package.ts';
import { live as answer, idOf, onStaging, redisInMemory, WAYS } from './testing.ts';

/** What a browser gets of the brain: the shared copy, the database, or the written book, and who starts the daily run. */

const held = vi.hoisted(() => ({
  pool: null as object | null,
  after: [] as (() => unknown)[],
}));
const query = vi.fn();
const learnOnce = vi.fn(async () => ({ version: 5, passed: true }));
vi.mock('@/lib/db.ts', () => ({ database: () => held.pool }));
vi.mock('./run.ts', () => ({ learnOnce }));
vi.mock('next/server', () => ({ after: (work: () => unknown) => held.after.push(work) }));
const { learnt } = await import('./live.ts');

const KEY = 'stg:cache:brain:live:v1';
const says = (live: Live | Error) =>
  query.mockImplementation(async (text: string) => {
    if (!text.includes('brain.')) return { rows: [] };
    expect(text).toBe('select brain.live() as live');
    if (live instanceof Error) throw live;
    return { rows: [{ live }] };
  });
const asks = () => query.mock.calls.filter(([text]) => text.includes('brain.')).length;

let redis: ReturnType<typeof redisInMemory>;
beforeEach(() => {
  onStaging(vi.stubEnv);
  redis = redisInMemory();
  resetCache(redis, 'stg');
  held.pool = { connect: async () => ({ query, release: () => {} }) };
  held.after = [];
  says(answer());
});
afterEach(() => {
  resetCache();
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

const FULL = {
  version: 4,
  ways: WAYS,
  dose: { [idOf(0)]: 1.2 },
  reach: 1,
  struck: [],
};

describe('what a browser may have', () => {
  it('comes from the database once, then from the one shared copy, in one command each', async () => {
    expect(await learnt()).toEqual(FULL);
    expect(await learnt()).toEqual(FULL);
    expect(asks()).toBe(1);
    expect(redis.calls).toEqual([
      ['get', KEY],
      ['set', KEY, { ex: 600, nx: true }],
      ['get', KEY],
    ]);
  });

  it('is kept no longer than the database says, and not at all when that is nothing', async () => {
    says(answer({ keep: 42 }));
    await learnt();
    expect(redis.calls.at(-1)).toEqual(['set', KEY, { ex: 42, nx: true }]);
    redis.held.clear();
    says(answer({ keep: 0 }));
    await learnt();
    expect(redis.held.size).toBe(0);
  });

  it('is the written book without a version, and what was struck stays struck in that', async () => {
    says(answer({ version: null, knowledge: null, struck: ['words-first'] }));
    expect(await learnt()).toEqual({ ...NOTHING_LEARNT, struck: ['words-first'] });
  });

  it('is the written book when what was learnt has a shape nobody knows', async () => {
    says(answer({ knowledge: { ways: 'all' } as never, struck: ['words-first'] }));
    expect(await learnt()).toEqual({ ...NOTHING_LEARNT, struck: ['words-first'] });
  });

  it('skips a word this code doesn’t know and uses the rest (a version made by newer code, CHARTER.md 7.4)', async () => {
    const newer = ['beside', 'hologram', 'map', 1, []];
    says(answer({ knowledge: { ways: [newer, ...WAYS], dose: {}, reach: 1 } as never }));
    expect((await learnt()).ways).toEqual(WAYS);
  });

  it('comes from the database when Redis fails, is slow or holds something else', async () => {
    resetCache({
      get: async () => Promise.reject(new Error('down')),
      set: async () => Promise.reject(new Error('down')),
    } as never);
    expect(await learnt()).toEqual(FULL);
    resetCache({ ...redis, get: () => new Promise(() => {}) } as never);
    expect(await learnt()).toEqual(FULL);
    resetCache(redis, 'stg');
    redis.held.set(KEY, { version: 'four' });
    expect(await learnt()).toEqual(FULL);
    resetCache(null);
    expect(await learnt()).toEqual(FULL);
  });

  it('is the written book when the database fails too, or there is none', async () => {
    says(new Error('down'));
    expect(await learnt()).toEqual(NOTHING_LEARNT);
    held.pool = null;
    expect(await learnt()).toEqual(NOTHING_LEARNT);
    expect(redis.held.size).toBe(0);
  });

  it('never holds what is for the server alone', async () => {
    const got = await learnt();
    expect(Object.keys(got).sort()).toEqual(['dose', 'reach', 'struck', 'version', 'ways']);
    expect(learntSchema.safeParse(got).success).toBe(true);
  });
});

describe('the daily run', () => {
  it('starts once, after the answer, when nobody has a copy and it is due', async () => {
    says(answer({ due: true }));
    await learnt();
    expect(learnOnce).not.toHaveBeenCalled();
    expect(held.after).toHaveLength(1);
    await held.after[0]?.();
    expect(learnOnce).toHaveBeenCalledExactlyOnceWith();
    await learnt();
    expect(held.after).toHaveLength(1);
  });

  it('doesn’t start when it isn’t due, and never on a preview', async () => {
    await learnt();
    redis.held.clear();
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('VERCEL_TARGET_ENV', 'preview');
    says(answer({ due: true }));
    expect(await learnt()).toEqual(FULL);
    expect(held.after).toEqual([]);
  });
});
