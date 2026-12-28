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
  const draws: number[] = [];
  const draw = async () => void draws.push(now);
  return { deps, tries, after, draws, draw };
}

describe('clearing a page', () => {
  it('is done at once when the edge takes it', async () => {
    const { deps, tries, draw } = edge(0);
    expect(await clearPages(purge, draw, deps)).toBe(true);
    expect(tries[0]).toBe(0);
  });

  it('is done again for a copy drawn before the change and put away after it, inside the three seconds', async () => {
    const waits: number[] = [];
    const { deps, after, draw } = edge(0);
    const real = { ...deps, sleep: async (ms: number) => void waits.push(ms) };
    await clearPages(purge, draw, real);
    for (const work of after) await work;
    // Two seconds are the longest an answer may take; the longest wait is the one every change of a public page gets.
    expect(waits.filter((ms) => ms !== 2000)).toEqual([5000, 1500, 4000]);
    expect(deps.deleteByTag).toHaveBeenCalledTimes(3);
  });

  it('has the page drawn anew after each clearing, so no visitor is the first to ask for it', async () => {
    const order: string[] = [];
    const { deps, after } = edge(0);
    const waiting: { at: number; go: () => void }[] = [];
    let now = 0;
    const real: PurgeDeps = {
      ...deps,
      deleteByTag: async () => void order.push('cleared'),
      sleep: (ms) => new Promise((go) => waiting.push({ at: now + ms, go })),
    };
    const draw = async () => void order.push('drawn');
    expect(await clearPages(purge, draw, real)).toBe(true);
    let isDone = false;
    const all = Promise.all(after).then(() => {
      isDone = true;
    });
    while (!isDone) {
      const next = waiting.sort((a, b) => a.at - b.at).shift();
      if (next) now = next.at;
      next?.go();
      await new Promise((go) => setTimeout(go));
    }
    await all;
    expect(order).toEqual(['cleared', 'drawn', 'cleared', 'drawn', 'cleared', 'drawn']);
  });

  it('draws it too when the edge took the clearing only later', async () => {
    const { deps, after, draw, draws } = edge(40_000);
    expect(await clearPages(purge, draw, deps)).toBe(false);
    expect(draws).toEqual([]);
    for (const work of after) await work;
    expect(draws.length).toBe(3);
    expect(draws[0]).toBeGreaterThan(40_000);
  });

  it('draws nothing off Vercel, where the next visitor gets the new page anyway', async () => {
    const { deps, after, draw, draws } = edge(0);
    expect(await clearPages(purge, draw, { ...deps, onVercel: false })).toBe(true);
    expect([after, draws]).toEqual([[], []]);
  });

  it('goes on behind the answer when the edge refuses, until it takes it', async () => {
    const { deps, tries, after, draw } = edge(40_000);
    expect(await clearPages(purge, draw, deps)).toBe(false);
    for (const work of after) await work;
    expect(tries.at(-1)).toBeGreaterThan(40_000);
    expect(tries.at(-1)).toBeLessThan(300_000);
  });

  it('gives up before the call has to end', async () => {
    const { deps, tries, after, draw } = edge(Number.POSITIVE_INFINITY);
    expect(await clearPages(purge, draw, deps)).toBe(false);
    for (const work of after) await work;
    expect(tries.length).toBeGreaterThan(9);
    expect(tries.at(-1)).toBeLessThan(290_000);
  });

  it('waits for no edge that hangs: that counts as refused', async () => {
    const { deps, after, draw } = edge(0);
    deps.deleteByTag = () => new Promise(() => {});
    expect(await clearPages(purge, draw, deps)).toBe(false);
    for (const work of after) await work;
  });

  it('is nothing to do when visitors see no change', async () => {
    const { deps, tries, draw } = edge(0);
    expect(await clearPages({ account: null, names: [], directory: false }, draw, deps)).toBe(true);
    expect(tries).toEqual([]);
  });
});
