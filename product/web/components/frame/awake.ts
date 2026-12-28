/**
 * Which elements are awake. A page may hold twenty; a phone runs three at a time, a laptop six. The nearest to the middle of the
 * screen come first. Nothing wakes while the page is still loading: a person has to have moved, scrolled or touched, or nothing
 * has happened for a while. One manager for the whole window, however many pages are drawn in it.
 */

export type Sleeper = {
  readonly el: Element;
  /** Bring it to life, or bring it back. */
  wake(): void;
  /** Out of sight: stop everything, keep the frame. */
  sleep(): void;
  /** Long out of sight, or its place is needed: only the still is left. */
  rest(): void;
  /** Sounding, or somebody is holding it: it isn't put to sleep for others. */
  busy(): boolean;
};

export const LONG_GONE = 20_000;
export const QUIET = 8_000;

type Held = { state: 'still' | 'awake' | 'asleep'; seen: number; near: boolean; eager: number };

const held = new Map<Sleeper, Held>();
let stirred = false;
let listening = false;
let looking = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
let watcher: IntersectionObserver | undefined;

const most = () => {
  const { deviceMemory, connection } = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  if (connection?.saveData) return 1;
  if (window.innerWidth < 900 || matchMedia('(pointer: coarse)').matches)
    return deviceMemory && deviceMemory <= 2 ? 1 : 3;
  return 6;
};

const far = (el: Element) => {
  const r = el.getBoundingClientRect();
  const middle = window.innerHeight / 2;
  // a tall one counts as near as soon as any of it lies over the middle
  return middle < r.top ? r.top - middle : middle > r.bottom ? middle - r.bottom : 0;
};

function settle() {
  looking = 0;
  if (!stirred || document.hidden) return;
  const now = performance.now();
  const room = most();
  const wanted = [...held]
    .filter(([, state]) => state.near)
    .map(([sleeper, state]) => ({ sleeper, state, far: far(sleeper.el) - state.eager * 1e6 }))
    .sort((a, b) => Number(b.sleeper.busy()) - Number(a.sleeper.busy()) || a.far - b.far)
    .slice(0, room);
  const chosen = new Set(wanted.map((one) => one.sleeper));
  let soon = false;
  for (const [sleeper, state] of held) {
    if (chosen.has(sleeper)) {
      state.seen = now;
      if (state.state !== 'awake') {
        state.state = 'awake';
        sleeper.wake();
      }
    } else if (state.state === 'awake' && !sleeper.busy()) {
      state.state = 'asleep';
      sleeper.sleep();
    }
    if (state.state === 'asleep') {
      // its place is needed at once when too many frames are kept, otherwise after a while
      const kept = [...held.values()].filter((one) => one.state !== 'still').length;
      if (kept > room + 1 || now - state.seen > LONG_GONE) {
        state.state = 'still';
        sleeper.rest();
      } else soon = true;
    }
  }
  clearTimeout(timer);
  if (soon) timer = setTimeout(look, 5000);
}

function look() {
  if (!looking) looking = requestAnimationFrame(settle);
}

let scrolling: ReturnType<typeof setTimeout> | undefined;
function moved() {
  // while somebody flies past, nothing wakes; when they slow down, what they stopped at does
  clearTimeout(scrolling);
  scrolling = setTimeout(look, 140);
}

function stir() {
  if (stirred) return;
  stirred = true;
  look();
}

function listen() {
  if (listening) return;
  listening = true;
  const once = { passive: true, once: true, capture: true } as const;
  for (const sign of ['pointermove', 'pointerdown', 'touchstart', 'scroll', 'keydown', 'wheel'])
    window.addEventListener(sign, stir, once);
  const quiet = () => setTimeout(stir, QUIET);
  if (document.readyState === 'complete') quiet();
  else window.addEventListener('load', quiet, { once: true });
  window.addEventListener('scroll', moved, { passive: true, capture: true });
  window.addEventListener('resize', moved, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      for (const [sleeper, state] of held)
        if (state.state === 'awake' && !sleeper.busy()) {
          state.state = 'asleep';
          sleeper.sleep();
        }
    } else look();
  });
  watcher = new IntersectionObserver(
    (all) => {
      for (const one of all)
        for (const [sleeper, state] of held)
          if (sleeper.el === one.target) state.near = one.isIntersecting;
      moved();
    },
    { rootMargin: '10% 0px' },
  );
}

/** Puts one element under the manager's care. `eager`: wake this one before others (it was just changed, or just touched). */
export function enrol(sleeper: Sleeper) {
  listen();
  const state: Held = { state: 'still', seen: 0, near: false, eager: 0 };
  held.set(sleeper, state);
  watcher?.observe(sleeper.el);
  return {
    eager(on: boolean) {
      state.eager = on ? 1 : 0;
      if (on) {
        stirred = true;
        state.near = true;
      }
      look();
    },
    /** It didn't come to life. Somebody else may have its place. */
    failed() {
      state.state = 'still';
      state.near = false;
      state.eager = 0;
      watcher?.unobserve(sleeper.el);
      look();
    },
    again: look,
    leave() {
      held.delete(sleeper);
      watcher?.unobserve(sleeper.el);
      look();
    },
  };
}

/** One thing sounds at a time. */
const sounding = new Map<object, () => void>();
export function sounds(who: object, hush: (() => void) | null) {
  if (!hush) {
    sounding.delete(who);
    return;
  }
  for (const [other, quiet] of sounding) if (other !== who) quiet();
  sounding.clear();
  sounding.set(who, hush);
}
