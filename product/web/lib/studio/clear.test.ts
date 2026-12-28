import { describe, expect, it, vi } from 'vitest';
import type { PurgeDeps } from '@/lib/identity/purge.ts';
import { clearPages } from './clear.ts';

const purge = { account: 'a', names: ['mali'], directory: false };

/** An edge that refuses until so many milliseconds have gone. */
function edge(refusesFor: number) {
  let now = 0;
  const after: Promise<unknown>[] = [];
  const tries: number[] = [];
  const deps: PurgeDeps = {
    onVercel: true,
    deleteByTag: vi.fn(async () => {
      tries.push(now);
      if (now < refusesFor) throw new Error('429');
    }),
    revalidate: vi.fn(),
    later: (work) => after.push(work),
    sleep: async (ms) => {
      now += ms;
    },
    log: vi.fn(),
  };
  return { deps, tries, after };
}

describe('clearing a page', () => {
  it('is done at once when the edge takes it', async () => {
    const { deps, tries } = edge(0);
    expect(await clearPages(purge, deps)).toBe(true);
    expect(tries[0]).toBe(0);
  });

  it('is done again for a copy drawn before the change and put away after it, inside the three seconds', async () => {
    const waits: number[] = [];
    const { deps, after } = edge(0);
    const real = { ...deps, sleep: async (ms: number) => void waits.push(ms) };
    await clearPages(purge, real);
    for (const work of after) await work;
    // Two seconds are the longest an answer may take; the longest wait is the one every change of a public page gets.
    expect(waits.filter((ms) => ms !== 2000)).toEqual([5000, 1500]);
    expect(deps.deleteByTag).toHaveBeenCalledTimes(3);
  });

  it('goes on behind the answer when the edge refuses, until it takes it', async () => {
    const { deps, tries, after } = edge(40_000);
    expect(await clearPages(purge, deps)).toBe(false);
    for (const work of after) await work;
    expect(tries.at(-1)).toBeGreaterThan(40_000);
    expect(tries.at(-1)).toBeLessThan(300_000);
  });

  it('gives up before the call has to end', async () => {
    const { deps, tries, after } = edge(Number.POSITIVE_INFINITY);
    expect(await clearPages(purge, deps)).toBe(false);
    for (const work of after) await work;
    expect(tries.length).toBeGreaterThan(9);
    expect(tries.at(-1)).toBeLessThan(290_000);
  });

  it('waits for no edge that hangs: that counts as refused', async () => {
    const { deps, after } = edge(0);
    deps.deleteByTag = () => new Promise(() => {});
    expect(await clearPages(purge, deps)).toBe(false);
    for (const work of after) await work;
  });

  it('is nothing to do when visitors see no change', async () => {
    const { deps, tries } = edge(0);
    expect(await clearPages({ account: null, names: [], directory: false }, deps)).toBe(true);
    expect(tries).toEqual([]);
  });
});
