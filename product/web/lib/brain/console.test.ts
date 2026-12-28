import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { keepLearnt, keptLearnt, resetCache } from './cache.ts';
import { NOTHING_LEARNT } from './package.ts';
import { live, redisInMemory, told } from './testing.ts';

/** What an admin can see and do: behind the site's own question first, in the admin's name, and gone from the shared copy at once. */

const consoleAdmin = vi.fn();
const learnOnce = vi.fn(async () => ({ version: 5, passed: true }));
vi.mock('@/lib/console.ts', () => ({ consoleAdmin: () => consoleAdmin() }));
vi.mock('./run.ts', () => ({ learnOnce }));
vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NOT_FOUND');
  },
}));
const { goBack, learnNow, readConsole, strike, switchOn } = await import('./console.ts');

const ADMIN = '11111111-2222-4333-8444-555555555555';
const KEY = 'stg:cache:brain:live:v1';
let asked: { text: string; values: unknown[]; as: unknown }[];
let redis: ReturnType<typeof redisInMemory>;
beforeEach(() => {
  asked = [];
  let as: unknown;
  const query = async (text: string, values: unknown[] = []) => {
    if (text.includes('set_config')) as = values[2];
    if (text.includes('brain.')) asked.push({ text, values, as });
    return { rows: [{ told: told(), live: live() }] };
  };
  const pool = { connect: async () => ({ query, release: () => {} }) };
  consoleAdmin.mockResolvedValue({ account: ADMIN, pool });
  redis = redisInMemory();
  redis.held.set(KEY, live());
  resetCache(redis, 'stg');
});
afterEach(() => {
  resetCache();
  vi.clearAllMocks();
});

const CHANGES: [string, () => Promise<unknown>, string, unknown[]][] = [
  ['strikes', () => strike('first-0a1b2c3d', true), 'strike($1, $2)', ['first-0a1b2c3d', true]],
  [
    'brings back',
    () => strike('first-0a1b2c3d', false),
    'strike($1, $2)',
    ['first-0a1b2c3d', false],
  ],
  ['goes back', () => goBack(3), 'go_back($1::integer)', [3]],
  ['goes on', () => goBack(null), 'go_back($1::integer)', [null]],
  ['switches off', () => switchOn(false), 'switch_on($1)', [false]],
];

describe('an admin', () => {
  it('sees everything in one trip, in their own name', async () => {
    expect(await readConsole()).toEqual({ told: told(), live: live() });
    expect(asked).toEqual([
      { text: 'select brain.console() as told, brain.live() as live', values: [], as: ADMIN },
    ]);
    expect(redis.calls).toEqual([]);
  });

  it.each(CHANGES)('%s, and the next idea already knows', async (_, press, call, values) => {
    await press();
    expect(asked).toEqual([{ text: `select brain.${call}`, values, as: ADMIN }]);
    // Somebody who asked the database just before this change comes too late to put the old answer back.
    await keepLearnt({ ...NOTHING_LEARNT, version: 4 }, 600);
    expect(await keptLearnt()).toBeNull();
    expect(redis.calls).toContainEqual(['set', KEY, { ex: 10 }]);
  });

  it('learns now, in their own name', async () => {
    expect(await learnNow()).toEqual({ version: 5, passed: true });
    expect(learnOnce).toHaveBeenCalledExactlyOnceWith(ADMIN);
  });
});

describe('anybody else', () => {
  it('gets "not found" from every call, and nothing is asked or changed', async () => {
    consoleAdmin.mockResolvedValue(null);
    for (const press of [readConsole, learnNow, ...CHANGES.map(([, one]) => one)]) {
      await expect(press()).rejects.toThrow('NOT_FOUND');
    }
    expect(asked).toEqual([]);
    expect(learnOnce).not.toHaveBeenCalled();
    expect(redis.calls).toEqual([]);
  });
});
