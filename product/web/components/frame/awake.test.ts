import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Sleeper } from './awake.ts';

/** A window 800 high with things in it, and an observer that says only what is true. */
type Thing = Sleeper & { says: string[]; top: number; loud: boolean };
let watch: ((all: { target: unknown; isIntersecting: boolean }[]) => void) | undefined;
let manager: typeof import('./awake.ts');
let things: { thing: Thing; care: ReturnType<typeof manager.enrol> }[];

const isNear = ({ top }: Thing) => top < 880 && top + 200 > -80;
const settle = () => vi.advanceTimersByTimeAsync(400);

async function look() {
  watch?.(things.map(({ thing }) => ({ target: thing.el, isIntersecting: isNear(thing) })));
  await settle();
}

function put(top: number, more: { heavy?: boolean } = {}) {
  let starts = 0;
  const thing: Thing = {
    says: [],
    top,
    loud: false,
    el: {
      getBoundingClientRect: () => ({
        top: thing.top,
        bottom: thing.top + 200,
        left: 0,
        right: 300,
      }),
    } as unknown as Element,
    ...more,
    wake: () => {
      thing.says.push('wake');
      return starts++ === 0;
    },
    sleep: () => thing.says.push('sleep'),
    rest: () => {
      starts = 0;
      thing.says.push('rest');
    },
    busy: () => thing.loud,
  };
  const one = { thing, care: manager.enrol(thing) };
  things.push(one);
  return one;
}
const awake = () =>
  things.map(({ thing }) => thing.says.at(-1) === 'wake').flatMap((on, n) => (on ? [n] : []));

beforeEach(async () => {
  vi.useFakeTimers();
  vi.resetModules();
  things = [];
  const page = new EventTarget();
  vi.stubGlobal('window', Object.assign(page, { innerWidth: 390, innerHeight: 800 }));
  vi.stubGlobal('document', Object.assign(new EventTarget(), { readyState: 'complete' }));
  vi.stubGlobal('navigator', {});
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  vi.stubGlobal('requestAnimationFrame', (fn: () => void) => setTimeout(fn, 16));
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(fn: typeof watch) {
        watch = fn;
      }
      observe() {}
      unobserve() {}
    },
  );
  manager = await import('./awake.ts');
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
const stir = () => window.dispatchEvent(new Event('pointermove'));

describe('which elements are awake', () => {
  it('are the ones that can be seen, three on a phone, and none before somebody is there', async () => {
    for (const top of [0, 200, 400, 650, 850]) put(top);
    await look();
    expect(awake()).toEqual([]);
    stir();
    await settle();
    expect(awake()).toEqual([0, 1, 2]);
  });

  it('never are far ones, however lately they were changed', async () => {
    for (const top of [100, 2000, 3000, 4000, 5000]) put(top);
    stir();
    await look();
    for (const { care } of things.slice(1)) care.eager(true);
    await settle();
    expect(awake()).toEqual([0]);
  });

  it('are first what can be seen, then what was just changed, then the nearest', async () => {
    for (const top of [-250, 600, 0, 300, 850]) put(top);
    things[4]?.care.eager(true);
    things[1]?.care.eager(true);
    await look();
    expect(awake()).toEqual([1, 2, 3]);
  });

  it('are not hurried any more once they are there', async () => {
    for (const top of [650, 0, 200, 400]) put(top);
    things[0]?.care.eager(true);
    await look();
    expect(awake()).toContain(0);
    things[0]?.care.ready();
    await settle();
    expect(awake()).toEqual([1, 2, 3]);
  });

  it('give their place back when they fail, until somebody changes them', async () => {
    for (const top of [0, 200, 400, 650]) put(top);
    stir();
    await look();
    expect(awake()).toEqual([0, 1, 2]);
    const [first] = things;
    first?.care.failed();
    await look();
    expect(awake()).toContain(3);
    expect(first?.thing.says).toEqual(['wake']);
    first?.care.eager(true);
    await settle();
    expect(first?.thing.says).toEqual(['wake', 'wake']);
  });

  it('go on sounding out of sight, take no place there, and sleep when it ends', async () => {
    for (const top of [0, 2000, 2200, 2400]) put(top);
    stir();
    await look();
    const [first] = things;
    if (first) first.thing.loud = true;
    for (const { thing } of things) thing.top -= 2000;
    await look();
    expect(awake()).toEqual([0, 1, 2, 3]);
    if (first) first.thing.loud = false;
    first?.care.again();
    await settle();
    expect(first?.thing.says).toEqual(['wake', 'sleep']);
  });
});

describe('heavy ones', () => {
  it('start one after another, and two are awake together on a laptop', async () => {
    Object.assign(window, { innerWidth: 1280 });
    for (const top of [0, 200, 400]) put(top, { heavy: true });
    put(600);
    stir();
    await look();
    const [one = -1] = awake().filter((n) => n < 3);
    expect(awake()).toEqual([one, 3]);
    things[one]?.care.ready();
    await settle();
    expect(awake()).toHaveLength(3);
    for (const { care } of things) care.ready();
    await settle();
    expect(awake()).toHaveLength(3);
  });

  it('are one at a time on a phone, and one that is no longer wanted doesn’t hold up the next', async () => {
    for (const top of [100, 1000]) put(top, { heavy: true });
    stir();
    await look();
    expect(awake()).toEqual([0]);
    for (const { thing } of things) thing.top -= 1000;
    await look();
    expect(things[0]?.thing.says).toEqual(['wake', 'sleep', 'rest']);
    expect(awake()).toEqual([1]);
  });
});
