/**
 * Which elements are awake. A page may hold twenty; a phone runs three at a time, a laptop six. What can be seen goes before what
 * only lies near, then the nearest to the middle of the screen come first. Nothing wakes while the page is still loading: a person
 * has to have moved, scrolled or touched, or nothing has happened for a while. One manager for the whole window, however many pages
 * are drawn in it.
 */

export type Sleeper = {
  readonly el: Element;
  /** It draws in three dimensions: only one of these starts at a time, and fewer are awake together. */
  readonly heavy?: boolean;
  /** Bring it back, or start it. `true`: it is starting, and `ready` or `failed` will follow. */
  wake(): boolean;
  /** Out of sight: stop everything, keep the frame. */
  sleep(): void;
  /** Long out of sight, or its place is needed: only the still is left. */
  rest(): void;
  /** Sounding: it isn't put to sleep for others. */
  busy(): boolean;
};

export const LONG_GONE = 20_000;
export const QUIET = 8_000;

type Held = {
  state: 'still' | 'awake' | 'asleep';
  seen: number;
  /** On the screen or right beside it, as the browser says and nobody else. */
  near: boolean;
  /** Before the others that are as visible, until it is there. */
  eager: boolean;
  starting: boolean;
  /** It failed. It stays a still until somebody changes it. */
  out: boolean;
};

const held = new Map<Sleeper, Held>();
let stirred = false;
let listening = false;
let looking = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
let watcher: IntersectionObserver | undefined;

const isPhone = () => window.innerWidth < 900 || matchMedia('(pointer: coarse)').matches;

const most = () => {
  const { deviceMemory, connection } = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  if (connection?.saveData) return 1;
  if (isPhone()) return deviceMemory && deviceMemory <= 2 ? 1 : 3;
  return 6;
};

const placeOf = (el: Element) => {
  const { top, bottom, left, right } = el.getBoundingClientRect();
  const middle = window.innerHeight / 2;
  return {
    visible: bottom > 0 && top < window.innerHeight && right > 0 && left < window.innerWidth,
    // a tall one counts as near as soon as any of it lies over the middle
    far: middle < top ? top - middle : middle > bottom ? middle - bottom : 0,
  };
};

/** Which ones should be awake now, the most wanted first. */
function choose(): Set<Sleeper> {
  // what sounds stays awake wherever it is, and takes no place from what can be seen
  const chosen = new Set<Sleeper>();
  for (const [sleeper, { state }] of held)
    if (state === 'awake' && sleeper.busy()) chosen.add(sleeper);
  let heavy = [...chosen].filter((one) => one.heavy).length;
  let places = most();
  const wanted = [...held]
    .filter(([, state]) => state.near && !state.out)
    .map(([sleeper, state]) => ({ sleeper, eager: state.eager, ...placeOf(sleeper.el) }))
    .sort(
      (a, b) =>
        Number(b.visible) - Number(a.visible) || Number(b.eager) - Number(a.eager) || a.far - b.far,
    );
  for (const { sleeper } of wanted) {
    if (places === 0) break;
    if (sleeper.heavy && !chosen.has(sleeper)) {
      if (heavy >= (isPhone() ? 1 : 2)) continue;
      heavy += 1;
    }
    chosen.add(sleeper);
    places -= 1;
  }
  return chosen;
}

function settle() {
  looking = 0;
  if (!stirred || document.hidden) return;
  const now = performance.now();
  const chosen = choose();
  const kept = () => [...held.values()].filter((one) => one.state !== 'still').length;
  const rest = (sleeper: Sleeper, state: Held) => {
    Object.assign(state, { state: 'still', starting: false });
    sleeper.rest();
  };
  let soon = false;
  for (const [sleeper, state] of held) {
    if (chosen.has(sleeper) || state.state === 'still') continue;
    if (state.state === 'awake') {
      state.state = 'asleep';
      sleeper.sleep();
    }
    // its place is needed at once when too many frames are kept, or when it would hold up the next heavy one
    const inTheWay = kept() > most() + 1 || (sleeper.heavy && state.starting);
    if (inTheWay || now - state.seen > LONG_GONE) rest(sleeper, state);
    else soon = true;
  }
  for (const sleeper of chosen) {
    const state = held.get(sleeper);
    if (!state) continue;
    state.seen = now;
    if (state.state === 'awake') continue;
    // two at once would stop everything else on the screen; `ready` and `failed` look again
    const other = [...held].some(([one, { starting }]) => one !== sleeper && one.heavy && starting);
    if (sleeper.heavy && other) continue;
    state.state = 'awake';
    state.starting = sleeper.wake();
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

/** Puts one element under the manager's care. */
export function enrol(sleeper: Sleeper) {
  listen();
  const state: Held = {
    state: 'still',
    seen: 0,
    near: false,
    eager: false,
    starting: false,
    out: false,
  };
  held.set(sleeper, state);
  watcher?.observe(sleeper.el);
  return {
    /** It was just changed, or just touched: it goes before others that are as visible as it is, until it is there. */
    eager(on: boolean) {
      state.eager = on && (state.state !== 'awake' || state.starting);
      if (on) {
        stirred = true;
        state.out = false;
      }
      look();
    },
    ready() {
      state.starting = false;
      state.eager = false;
      look();
    },
    /** It didn't come to life. Somebody else may have its place. `again`: it had no fair chance, so it may try once more. */
    failed(again = false) {
      Object.assign(state, { state: 'still', starting: false, eager: false, out: !again });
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
  const others = [...sounding].filter(([other]) => other !== who);
  sounding.clear();
  sounding.set(who, hush);
  for (const [, quiet] of others) quiet();
}
