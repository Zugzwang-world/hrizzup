import {
  apply,
  type By,
  bytesOf,
  chosen,
  cut,
  type Files,
  LIMITS,
  lastGesture,
  lastUndo,
  mended,
  newId,
  type Op,
  type Page,
  type Step,
  type Taken,
  type Thing,
  takeBack,
} from '@hrizzup/page';
import { type Caller, call } from './call.ts';
import type { Guest } from './calls/b.ts';
import { browserBox, type DraftBox, type Kept, type Unsent } from './draft-box.ts';

/** A step as this screen shows it: those that haven't reached the server yet carry the number they will most likely get. */
export type Shown = Pick<Step, 'n' | 'ref' | 'by' | 'says' | 'ops' | 'back' | 'of' | 'undoes'> & {
  isSent: boolean;
};

export type Live = {
  /** The person's own AI, while it is there, and what it says it is doing. */
  ai?: Guest;
  /** How many screens have this page open, this one included. */
  screens: number;
  saved: 'yes' | 'sending' | 'offline';
};

/** What `on` is told: something to draw again, or a line for the person. */
export type News = { what: 'page' | 'live' } | { what: 'says'; says: string };

export type Draft = {
  readonly id: string;
  /** Done once a page is there, this phone's or the server's. Rejects with the line to show when there is none. */
  readonly ready: Promise<void>;
  /** The page as it is on this screen: null until `ready`. */
  readonly page: Page | null;
  readonly rev: number;
  readonly steps: readonly Shown[];
  readonly files: Files;
  readonly live: Live;
  readonly canUndo: boolean;
  readonly canRedo: boolean;
  /** Changes the page, on screen at once and sent within 400 ms (`now`: at once). Answers the step's `ref`, or null if nothing was left to change. */
  do(ops: Op[], says: string, more?: { of?: string; now?: boolean; by?: By }): string | null;
  /**
   * Takes back one step, or without a `ref` the last gesture, whoever made it. `whole`: everything that was done together with that
   * step.
   */
  undo(ref?: string, how?: { whole: true }): void;
  redo(): void;
  /** While a finger holds a thing, changes to it from elsewhere wait. */
  hold(thing: string): void;
  release(): void;
  /** Files that came by `files.done`, so they can be drawn before the server names them. */
  know(files: Files): void;
  /** Something that has to reach the server before the next steps do, such as the names of new files. */
  before(work: Promise<unknown>): void;
  /** Something its owner has to hear about this page: it goes where the draft's own lines go. */
  say(says: string): void;
  on(fn: (news: News) => void): () => void;
  /** Sends what waits, and asks for what is new. */
  sync(): Promise<void>;
  close(): void;
  readonly isClosed: boolean;
};

/** What a draft works with; a test hands in its own. */
export type Tools = {
  call: Caller;
  box: DraftBox;
  /** Runs something later, and answers how to stop it. */
  later(fn: () => void, ms: number): () => void;
  isHidden(): boolean;
  /** Tells when the connection or the tab comes back. */
  onBack(fn: () => void): () => void;
  /** What the server drew the screen with, so nothing is fetched twice. */
  start?: Kept;
};

const HAND: By = { who: 'hand' };

const SEND_AFTER = 400;
const ASK_TOGETHER = 700;
const ASK_ALONE = 10_000;
const TRY_AGAIN = [1_000, 2_000, 5_000, 10_000, 30_000];
/** Steps and bytes of one sending, well under what a call may hold. */
const MOST_STEPS = 100;
const MOST_BYTES = 700 * 1024;
const STEPS_KEPT = 300;

let browser: DraftBox | undefined;
const inBrowser = (): Tools => {
  browser ??= browserBox();
  return {
    call,
    box: browser,
    later: (fn, ms) => {
      const timer = setTimeout(fn, ms);
      return () => clearTimeout(timer);
    },
    isHidden: () => document.visibilityState === 'hidden',
    onBack: (fn) => {
      const back = () => {
        if (document.visibilityState === 'visible') fn();
      };
      window.addEventListener('online', fn);
      document.addEventListener('visibilitychange', back);
      return () => {
        window.removeEventListener('online', fn);
        document.removeEventListener('visibilitychange', back);
      };
    },
  };
};

/** The answers after which this page is never ours to change again. */
const OVER: readonly string[] = ['gone', 'not-yours', 'sign-in'];

/** The steps that lead to a revision with none missing between them: behind a gap, taking one back would take back the wrong one. */
function withoutGap(steps: Step[], rev: number): Step[] {
  let from = steps.length;
  for (let n = rev; from > 0 && steps[from - 1]?.n === n; n--) from--;
  return steps.slice(from);
}

type Waiting = Unsent & { by: By; back: Op[] };

/**
 * One page, open on this screen. What is shown is always the server's page with this screen's unsent steps on top, so every screen
 * ends with the same page to the letter: when somebody else was quicker, the server's page comes in underneath and the unsent steps
 * are put on again.
 */
export function openDraft(id: string, tools: Partial<Tools> = {}): Draft {
  const use: Tools = {
    ...(tools.call && tools.box && tools.later ? {} : inBrowser()),
    ...tools,
  } as Tools;
  const screen = newId('step');
  const listeners = new Set<(news: News) => void>();

  let base: Kept | null = null;
  let queue: Waiting[] = [];
  let page: Page | null = null;
  let held: Thing | null = null;
  let view: Page | null = null;
  let known: Files = {};
  let live: Live = { screens: 1, saved: 'yes' };

  let order = Date.now() * 1000;
  let isClosed = false;
  /** Set when the server says this page isn't ours or is gone: nothing more is sent. */
  let isLost = false;
  let first = 0;
  let sending: Promise<void> | null = null;
  let asking: Promise<void> | null = null;
  let failed = 0;
  let isOffline = false;
  /** Somebody's AI has the code for this page and may knock any moment. */
  let isAwaited = false;
  let stopSend: (() => void) | null = null;
  let stopAsk: (() => void) | null = null;

  /** The same list and the same files until something changes, so whoever draws them can compare. */
  let listed: readonly Shown[] | null = null;
  let filed: Files | null = null;

  const tell = (news: News) => {
    if (news.what === 'page') {
      listed = null;
      filed = null;
    }
    for (const fn of listeners) fn(news);
  };
  const say = (says: string) => tell({ what: 'says', says });
  const setLive = (next: Partial<Live>) => {
    const was = JSON.stringify(live);
    live = { ...live, ...next };
    if (JSON.stringify(live) !== was) tell({ what: 'live' });
  };
  const saved = (): Live['saved'] =>
    queue.length === 0 ? 'yes' : isOffline ? 'offline' : 'sending';

  /** The page with the held thing as the finger holds it. */
  function look() {
    const mine = held;
    if (!page || !mine) {
      view = page;
      return;
    }
    const isThere = page.things.some((thing) => thing.id === mine.id);
    const things = isThere
      ? page.things.map((thing) => (thing.id === mine.id ? mine : thing))
      : [...page.things, mine];
    view = page.bands.some((band) => band.id === mine.band) ? { ...page, things } : page;
  }

  /** The server's page with every unsent step put on again. A step that has lost its target goes, with a line. */
  function rebuild() {
    if (!base) return;
    let next = base.page;
    const lost: Waiting[] = [];
    queue = queue.filter((step) => {
      const done = apply(next, step.ops);
      if (step.ops.length > 0 && done.back.length === 0 && done.left.length > 0) {
        lost.push(step);
        return false;
      }
      next = done.page;
      step.back = done.back;
      return true;
    });
    page = next;
    look();
    if (lost.length > 0) {
      void use.box.drop(id, lost);
      say(`"${lost[0]?.says}" couldn't be kept: what it changed is gone.`);
    }
  }

  const steps = (): Shown[] => {
    if (!base) return [];
    const { rev } = base;
    const sent = base.steps.map((step) => ({ ...step, isSent: true }));
    const numbers = new Map(sent.map((step) => [step.ref, step.n]));
    const unsent = queue.map(({ undoes, order: _, ...step }, i) => {
      const n = rev + i + 1;
      numbers.set(step.ref, n);
      const target = typeof undoes === 'string' ? numbers.get(undoes) : undoes;
      return { ...step, n, isSent: false, ...(target === undefined ? {} : { undoes: target }) };
    });
    return [...sent, ...unsent];
  };

  function put(step: Omit<Waiting, 'order' | 'back'>, now: boolean): string | null {
    if (!page || isLost || isClosed) return null;
    if (step.undoes === undefined && bytesOf(step.ops) > LIMITS.stepBytes) {
      say('That is too much for one change.');
      return null;
    }
    const done = apply(page, step.ops);
    if (step.ops.length > 0 && done.back.length === 0) return null;
    const waiting: Waiting = { ...step, order: ++order, back: done.back };
    page = done.page;
    if (held && view) {
      const mine = apply(view, step.ops).page.things.find((thing) => thing.id === held?.id);
      held = mine ?? null;
    }
    look();
    queue.push(waiting);
    const { back: _, ...kept } = waiting;
    void use.box.add(id, kept);
    tell({ what: 'page' });
    setLive({ saved: saved() });
    sendIn(now ? 0 : SEND_AFTER);
    return step.ref;
  }

  function putBack(targets: readonly Shown[]) {
    const of = targets.length > 1 ? newId('turn') : undefined;
    for (const step of targets) {
      const { ops, says } = takeBack(step as Taken);
      const undoes = step.isSent ? step.n : step.ref;
      put({ ref: newId('step'), says, ops, undoes, by: HAND, ...(of ? { of } : {}) }, true);
    }
  }

  function sendIn(ms: number) {
    // Without a page there is nothing to send on: `fetchPage` comes first, and starts this.
    if (!base || sending || isLost || isClosed) return;
    if (stopSend && ms > 0) return;
    stopSend?.();
    stopSend = use.later(() => {
      stopSend = null;
      void send();
    }, ms);
  }

  /** What goes in one sending: as many as fit. What takes a step back is known to the server, so big ones go without it. */
  function batch(): { sent: Waiting[]; steps: unknown[] } {
    const sent: Waiting[] = [];
    const out: unknown[] = [];
    let size = 0;
    for (const step of queue.slice(0, MOST_STEPS)) {
      const { order: _, back: __, ...plain } = step;
      const isBig =
        plain.undoes !== undefined &&
        (plain.ops.length > LIMITS.stepOps || bytesOf(plain.ops) > LIMITS.stepBytes);
      const one = isBig ? { ...plain, ops: [] } : plain;
      size += bytesOf(one);
      if (sent.length > 0 && size > MOST_BYTES) break;
      sent.push(step);
      out.push(one);
    }
    return { sent, steps: out };
  }

  function send(): Promise<void> {
    sending ??= sendNow().finally(() => {
      sending = null;
      if (queue.length > 0 && first === 0 && !isLost && !isClosed) {
        sendIn(failed > 0 ? (TRY_AGAIN[Math.min(failed, TRY_AGAIN.length) - 1] ?? 0) : 0);
      }
    });
    return sending;
  }

  async function sendNow() {
    if (!base || queue.length === 0 || first > 0) return;
    const from = base;
    const { sent, steps: out } = batch();
    const answer = await use.call('steps.add', { id, base: from.rev, steps: out });
    if (isClosed) return;
    if (!answer.ok) {
      failed++;
      isLost = OVER.includes(answer.why);
      const wasOffline = isOffline;
      isOffline = answer.why === 'offline';
      setLive({ saved: saved() });
      if (isLost || (isOffline && !wasOffline) || (failed === 3 && !isOffline)) say(answer.says);
      return;
    }
    failed = 0;
    isOffline = false;
    const page = answer.page ?? sent.reduce((on, step) => apply(on, step.ops).page, from.page);
    leaveQueue(sent);
    // `ask` can have brought these steps back already, and more: then its page is the newer one.
    if (answer.rev >= base.rev) {
      take({ rev: answer.rev, page, steps: answer.steps, files: answer.files ?? {} });
    } else {
      rebuild();
      tell({ what: 'page' });
    }
    for (const one of answer.refused) say(one.says);
    setLive({ saved: saved() });
  }

  function leaveQueue(gone: readonly Waiting[]) {
    if (gone.length === 0) return;
    const refs = new Set(gone.map((step) => step.ref));
    queue = queue.filter((step) => !refs.has(step.ref));
    void use.box.drop(id, gone);
  }

  /** The server's newer state comes in underneath. What it holds already waits no longer. */
  function take(next: Kept) {
    const arrived = new Set(next.steps.map((step) => step.ref));
    leaveQueue(queue.filter((step) => arrived.has(step.ref)));
    const last = base?.steps.at(-1)?.n ?? 0;
    const steps = [...(base?.steps ?? []), ...next.steps.filter((step) => step.n > last)];
    base = {
      rev: next.rev,
      page: next.page,
      steps: withoutGap(steps, next.rev).slice(-STEPS_KEPT),
      files: { ...base?.files, ...next.files },
    };
    void use.box.keep(id, base);
    rebuild();
    tell({ what: 'page' });
  }

  function askIn(ms: number) {
    stopAsk?.();
    stopAsk = null;
    if (isClosed || isLost || use.isHidden()) return;
    stopAsk = use.later(() => {
      stopAsk = null;
      void ask();
    }, ms);
  }

  function ask(): Promise<void> {
    asking ??= askNow().finally(() => {
      asking = null;
      askIn(live.ai || live.screens > 1 || isAwaited ? ASK_TOGETHER : ASK_ALONE);
    });
    return asking;
  }

  async function askNow() {
    if (!base || isClosed) return;
    const { rev } = base;
    const answer = await use.call('steps.since', { id, rev, screen });
    if (!answer.ok || isClosed) return;
    setLive({ screens: answer.here.screens, ai: answer.here.ai });
    isAwaited = answer.here.soon === true;
    // A sending that came back in the meantime knows more than this answer.
    if (base.rev !== rev || answer.rev <= rev) return;
    const page =
      answer.page ?? answer.steps.reduce((on, step) => apply(on, step.ops).page, base.page);
    take({ rev: answer.rev, page, steps: answer.steps, files: answer.files ?? {} });
    setLive({ saved: saved() });
  }

  async function fetchPage() {
    const answer = await use.call('page.get', { id });
    if (isClosed) return;
    if (answer.ok) {
      const { rev, page: now, steps: newest, files } = answer;
      if (!base || rev >= base.rev) {
        base = null;
        take({ rev, page: now, steps: newest, files });
      }
      return;
    }
    isLost = OVER.includes(answer.why);
    isOffline = answer.why === 'offline';
    if (!base) throw new Error(answer.says);
    say(answer.says);
  }

  /** The newest copy first, so the page stands there without a connection; then the server's. */
  async function open() {
    const [here, unsent] = await Promise.all([use.box.page(id), use.box.unsent(id)]);
    if (isClosed) return;
    // Without a connection the screen itself is a copy, and what this phone heard since then is newer.
    const kept = use.start && !(here && here.rev > use.start.rev) ? use.start : here;
    queue = unsent.map((step) => ({ ...step, by: step.by ?? HAND, back: [] }));
    if (kept) take(kept);
    const go = () => {
      setLive({ saved: saved() });
      if (queue.length > 0) sendIn(0);
      askIn(0);
    };
    if (use.start) go();
    else if (kept) void fetchPage().then(go);
    else {
      await fetchPage();
      go();
    }
  }

  const ready = open();
  // Whoever opens a draft reads `ready`; nobody has to, so a failure is never an error of its own.
  ready.catch(() => undefined);
  const stopBack = use.onBack(() => {
    if (queue.length > 0) {
      stopSend?.();
      stopSend = null;
      sendIn(0);
    }
    askIn(0);
  });

  return {
    id,
    ready,
    get page() {
      return view;
    },
    get rev() {
      return base?.rev ?? 0;
    },
    get steps() {
      listed ??= steps();
      return listed;
    },
    get files() {
      filed ??= { ...base?.files, ...known };
      return filed;
    },
    get live() {
      return live;
    },
    get canUndo() {
      return lastGesture(steps()).length > 0;
    },
    get canRedo() {
      return lastUndo(steps()).length > 0;
    },
    do(ops, says, { of, now = false, by = HAND } = {}) {
      const line = cut(says, LIMITS.says);
      return put(
        { ref: newId('step'), says: line, ops: mended(ops), by, ...(of ? { of } : {}) },
        now,
      );
    },
    undo(ref, how) {
      const all = steps();
      if (ref === undefined) return putBack(lastGesture(all));
      const step = all.find((one) => one.ref === ref);
      if (!step) return;
      const { n, of } = step;
      putBack(chosen(all, how?.whole && of !== undefined ? { of } : { n }));
    },
    redo() {
      putBack(lastUndo(steps()));
    },
    hold(thing) {
      held = view?.things.find((one) => one.id === thing) ?? null;
    },
    release() {
      if (!held) return;
      held = null;
      look();
      tell({ what: 'page' });
    },
    know(files) {
      known = { ...known, ...files };
      tell({ what: 'page' });
    },
    say,
    before(work) {
      first++;
      const go = () => {
        first--;
        if (first === 0 && queue.length > 0) sendIn(0);
      };
      work.then(go, go);
    },
    on(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    async sync() {
      await ready;
      do await send();
      while (queue.length > 0 && first === 0 && failed === 0 && !isLost && !isClosed);
      await ask();
    },
    get isClosed() {
      return isClosed;
    },
    close() {
      isClosed = true;
      stopSend?.();
      stopAsk?.();
      stopBack();
      listeners.clear();
    },
  };
}
