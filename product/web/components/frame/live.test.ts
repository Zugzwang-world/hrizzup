import type { ElementRecord } from '@hrizzup/shelf';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { DoorStart, DoorTo, Now } from './door.ts';
import { type LiveOptions, type LiveTo, live, SWAP_EVERY } from './live.ts';

/** The frames `live` makes, each with the door it was given; the test plays the element and the manager. */
type Opened = {
  frame: Record<string, unknown> & { gone: boolean };
  start: DoorStart;
  to: DoorTo;
  soon: number;
  told: unknown[];
  begun: boolean;
  /** It says hello, and is told everything. */
  hello(): void;
  ready(): void;
};
const made = vi.hoisted(() => ({ doors: [] as unknown[], care: {} as Record<string, unknown> }));
const doors = made.doors as Opened[];
const care = made.care as {
  sleeper: { wake(): boolean; sleep(): void; rest(): void; busy(): boolean };
  eager: ReturnType<typeof vi.fn>;
  ready: ReturnType<typeof vi.fn>;
  failed: ReturnType<typeof vi.fn>;
  again: ReturnType<typeof vi.fn>;
};
vi.mock('./door.ts', async (whole) => ({
  ...(await whole<object>()),
  openDoor(frame: Opened['frame'], start: DoorStart, to: DoorTo, soon: number) {
    const one: Opened = {
      frame,
      start,
      to,
      soon,
      told: [],
      begun: false,
      hello: () => {
        one.begun = true;
      },
      ready: () => {
        one.begun = true;
        to.onReady?.();
      },
    };
    doors.push(one);
    const tell = (what: unknown) => one.told.push(what);
    return {
      get begun() {
        return one.begun;
      },
      now: (next: Now) => tell(next.fill),
      sleep: () => tell('sleep'),
      wake: () => tell('wake'),
      hush: () => tell('hush'),
      at: (at: string) => tell(`at ${at}`),
      spot: async () => null,
      end: () => tell('end'),
    };
  },
}));
vi.mock('./awake.ts', async (whole) => ({
  ...(await whole<object>()),
  enrol: (sleeper: unknown) => Object.assign(made.care, { sleeper }),
}));

const now = (words: string): Now => ({
  fill: { words },
  look: {},
  files: {},
  page: { light: 'day', ground: '#ffffff', ink: '#111111', colours: [] },
  who: { name: 'Mo' },
  docs: {},
});
const record = (more: object = {}) =>
  ({ key: 'small/board', version: 2, name: 'The board', small: true, ...more }) as ElementRecord;

function start(to: LiveTo = {}, more: Partial<LiveOptions> = {}) {
  const host = { append() {} } as unknown as HTMLElement;
  return live(
    host,
    now('first'),
    {
      record: record(),
      mode: 'show',
      view: 'front',
      touch: true,
      kept: { page: 'mo', thing: 't_1', element: 'small/board' },
      look: { frame: 'live' },
      ...more,
    },
    to,
  );
}
const last = () => doors.at(-1) as Opened;

beforeEach(() => {
  vi.useFakeTimers();
  doors.length = 0;
  for (const name of ['eager', 'ready', 'failed', 'again', 'leave'])
    Object.assign(made.care, { [name]: vi.fn() });
  vi.stubGlobal('location', { href: 'https://hrizzup.test/mo/secret-link' });
  vi.stubGlobal('requestAnimationFrame', (fn: () => void) => setTimeout(fn, 16));
  vi.stubGlobal('document', {
    createElement: () => {
      const frame = {
        gone: false,
        dataset: {},
        setAttribute: () => {},
        remove: () => {
          frame.gone = true;
        },
      };
      return frame;
    },
  });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('one element’s life', () => {
  it('starts in a frame that learns nothing of the page’s address and can’t be reached yet', () => {
    const one = start();
    expect(care.sleeper.wake()).toBe(true);
    const { frame } = last();
    expect(frame).toMatchObject({ referrerPolicy: 'no-referrer', inert: true });
    expect(last().start.home).toBe('https://hrizzup.test/embed/small/board/2/');
    last().ready();
    expect(frame.inert).toBe(false);
    one.touch(false);
    expect(frame.inert).toBe(true);
  });

  it('has longer to get ready when it is a small one', () => {
    start();
    care.sleeper.wake();
    expect(last().soon).toBe(8000);
    start({}, { record: { ...record(), key: 'core/release', small: undefined } as never });
    care.sleeper.wake();
    expect(last().soon).toBe(4000);
  });

  it('is told to sleep when it gets ready after it was put to sleep', () => {
    start();
    care.sleeper.wake();
    care.sleeper.sleep();
    last().ready();
    expect(last().told).toEqual(['sleep']);
    expect(care.sleeper.wake()).toBe(false);
    expect(last().told).toEqual(['sleep', 'wake']);
  });

  it('takes a height only from the one that shows', () => {
    const onSize = vi.fn();
    start({ onSize });
    care.sleeper.wake();
    last().to.onSize?.(900);
    expect(onSize).not.toHaveBeenCalled();
    last().ready();
    last().to.onSize?.(700);
    expect(onSize.mock.calls).toEqual([[700]]);
  });

  it('may try again when it was slow only because nobody could see it', () => {
    start();
    care.sleeper.wake();
    care.sleeper.sleep();
    last().to.onFail?.('slow');
    expect(care.failed).toHaveBeenLastCalledWith(true);
    care.sleeper.wake();
    last().to.onFail?.('slow');
    expect(care.failed).toHaveBeenLastCalledWith(false);
  });

  it('stays a still after three starts that failed', () => {
    const one = start();
    for (let n = 0; n < 5; n += 1) {
      one.now(now(`${n}`));
      if (care.eager.mock.calls.length > n) care.sleeper.wake();
      if (!last().frame.gone) last().to.onFail?.('broken');
    }
    expect(doors).toHaveLength(3);
  });
});

describe('a change to a small one', () => {
  it('while it is coming goes along with it, or after it, and never sends it away', () => {
    const onReady = vi.fn();
    const one = start({ onReady });
    care.sleeper.wake();
    last().ready();
    for (const letter of ['a', 'ab', 'abc']) one.now(now(letter));
    vi.advanceTimersByTime(SWAP_EVERY);
    expect(doors).toHaveLength(2);
    expect(last().start.fill).toEqual({ words: 'abc' });
    // the line is slow: before its hello it simply takes the newest
    one.now(now('abcd'));
    expect(last().told).toEqual([{ words: 'abcd' }]);
    // once it has been told, it gets there first, and the newest is brought once
    last().hello();
    for (const letter of ['abcde', 'abcdef']) one.now(now(letter));
    vi.advanceTimersByTime(5000);
    expect(doors).toHaveLength(2);
    expect(last().frame.gone).toBe(false);
    last().ready();
    vi.advanceTimersByTime(SWAP_EVERY);
    expect(doors).toHaveLength(3);
    expect(last().start.fill).toEqual({ words: 'abcdef' });
    last().ready();
    vi.advanceTimersByTime(5000);
    expect(doors).toHaveLength(3);
    expect(onReady).toHaveBeenCalledTimes(3);
  });

  it('is told to a core element, which goes on running', () => {
    const one = start({}, { record: { ...record(), small: undefined } as never });
    care.sleeper.wake();
    last().ready();
    one.now(now('next'));
    vi.advanceTimersByTime(5000);
    expect(doors).toHaveLength(1);
    expect(last().told).toEqual([{ words: 'next' }]);
  });

  it('comes where it stood, also after it went somewhere by itself', () => {
    const onAt = vi.fn();
    const one = start({ onAt }, { view: 'full', at: 'track/1' });
    care.sleeper.wake();
    expect(last().start.at).toBe('track/1');
    last().ready();
    last().to.onAt?.('track/3');
    one.now(now('next'));
    vi.advanceTimersByTime(SWAP_EVERY);
    expect(last().start.at).toBe('track/3');
    one.at('track/2');
    expect(last().told).toEqual(['at track/2']);
  });
});

describe('its sound', () => {
  const loud = () => {
    const onSound = vi.fn();
    const one = start({ onSound });
    care.sleeper.wake();
    last().ready();
    last().to.onSound?.(true);
    expect(care.sleeper.busy()).toBe(true);
    return { one, onSound };
  };
  const over = (onSound: ReturnType<typeof vi.fn>) => {
    expect(onSound.mock.calls).toEqual([[true], [false]]);
    expect(care.sleeper.busy()).toBe(false);
    expect(care.again).toHaveBeenCalled();
  };

  it('ends when it says so', () => {
    const { onSound } = loud();
    last().to.onSound?.(false);
    over(onSound);
  });
  it('ends when it is taken away', () => {
    const { onSound } = loud();
    care.sleeper.rest();
    over(onSound);
  });
  it('ends when it fails', () => {
    const { onSound } = loud();
    last().to.onFail?.('left');
    over(onSound);
  });
  it('ends when it is unmounted', () => {
    const { one, onSound } = loud();
    one.end();
    over(onSound);
  });
  it('ends when a silent one takes its place', () => {
    const { one, onSound } = loud();
    one.now(now('silent'));
    vi.advanceTimersByTime(SWAP_EVERY);
    last().ready();
    vi.advanceTimersByTime(100);
    over(onSound);
  });
  it('ends when another one sounds', () => {
    const { onSound } = loud();
    const first = last();
    start();
    care.sleeper.wake();
    last().ready();
    last().to.onSound?.(true);
    expect(first.told).toEqual(['hush']);
    expect(onSound.mock.calls).toEqual([[true], [false]]);
  });
});
