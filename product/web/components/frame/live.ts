import { type ElementRecord, embedAt } from '@hrizzup/shelf';
import { enrol, sounds } from './awake.ts';
import { ALLOW, type Door, type DoorTo, type Now, openDoor, SEAL, type Spot } from './door.ts';
import { keep, keptOf } from './kept.ts';

/** What the frame needs to know that isn't on the page itself. */
export type LiveOptions = {
  readonly thing: string;
  readonly record: ElementRecord;
  readonly mode: 'show' | 'edit' | 'still';
  readonly view: 'front' | 'full';
  readonly who: { readonly name: string; readonly handle?: string; readonly zone?: string };
  readonly docs?: { readonly [id: string]: { readonly bytes: number } };
  readonly at?: string;
  /** Where elements are served, for a test bench. */
  readonly base?: string;
  /** The names of the two states a frame's element has in the page's own styles. */
  readonly look: { readonly frame: string };
};

export type LiveTo = Omit<DoorTo, 'onKeep' | 'onSound'> & {
  onLive?(on: boolean): void;
  onSound?(on: boolean): void;
};

/** A change to a small element loads it anew behind itself; more often than this would only make it flicker. */
export const SWAP_EVERY = 500;

type Run = { frame: HTMLIFrameElement; door: Door; ready: boolean };

/**
 * One element's life on a page: only a still, then a frame behind it, then the frame alone; asleep out of sight, gone after a
 * while, and back. It owns the frames in `host` (moving a frame in the document would restart it, so React never touches them).
 */
export function live(host: HTMLElement, first: Now, options: LiveOptions, to: LiveTo) {
  const { record } = options;
  const small = record.small === true;
  let now = first;
  let on: Run | null = null;
  let coming: Run | null = null;
  let sounding = false;
  let failures = 0;
  let last = 0;
  let waiting: ReturnType<typeof setTimeout> | undefined;
  let gone = false;

  const drop = (run: Run | null) => {
    if (!run) return;
    run.door.end();
    run.frame.remove();
  };

  const quiet = () => {
    sounding = false;
    on?.door.hush();
  };

  const bring = () => {
    drop(coming);
    last = performance.now();
    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox', SEAL);
    frame.setAttribute('allow', ALLOW);
    frame.title = record.name;
    frame.className = options.look.frame;
    const file = (options.view === 'full' ? record.full : record.front)?.file ?? 'index.html';
    const run: Run = { frame, ready: false } as Run;
    run.door = openDoor(
      frame,
      {
        ...now,
        mode: options.mode,
        view: options.view,
        at: options.at ?? '',
        who: options.who,
        docs: options.docs ?? {},
        kept: options.mode === 'still' ? null : keptOf(options.thing),
      },
      {
        ...to,
        onReady() {
          run.ready = true;
          if (coming !== run) return;
          const old = on;
          on = run;
          coming = null;
          frame.dataset.on = '';
          // the old one goes one frame later, so there is never a moment with nothing
          requestAnimationFrame(() => drop(old));
          failures = 0;
          to.onReady?.();
          to.onLive?.(true);
        },
        onSound(loud) {
          sounding = loud;
          sounds(run, loud ? quiet : null);
          to.onSound?.(loud);
        },
        onKeep: (what) => keep(options.thing, what),
        onFail(why) {
          frame.remove();
          failures += 1;
          if (coming === run) coming = null;
          if (on === run) {
            on = null;
            to.onLive?.(false);
          }
          if (!on) care.failed();
          to.onFail?.(why);
        },
      },
    );
    frame.src = embedAt(record.key, record.version, file, options.base);
    coming = run;
    host.append(frame);
  };

  const care = enrol({
    el: host,
    wake() {
      if (gone || failures > 2) return;
      if (on) on.door.wake();
      else if (!coming) bring();
    },
    sleep: () => on?.door.sleep(),
    rest() {
      clearTimeout(waiting);
      sounds(on ?? {}, null);
      drop(on);
      drop(coming);
      on = null;
      coming = null;
      to.onLive?.(false);
    },
    busy: () => sounding,
  });

  const swap = () => {
    clearTimeout(waiting);
    waiting = setTimeout(bring, Math.max(0, SWAP_EVERY - (performance.now() - last)));
  };

  return {
    /** A finger, our code or somebody's AI changed it. A sleeping one wakes, so that the change is seen. */
    now(next: Now) {
      now = next;
      if (!on && !coming) return care.eager(true);
      if (!small) {
        on?.door.now(next);
        coming?.door.now(next);
      } else swap();
    },
    at: (at: string) => on?.door.at(at),
    eager: (first: boolean) => care.eager(first),
    spot: (x: number, y: number): Promise<Spot | null> =>
      on?.ready ? on.door.spot(x, y) : Promise.resolve(null),
    end() {
      gone = true;
      clearTimeout(waiting);
      care.leave();
      drop(on);
      drop(coming);
    },
  };
}
