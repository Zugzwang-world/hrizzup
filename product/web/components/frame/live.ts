import { type ElementRecord, embedAt } from '@hrizzup/shelf';
import { enrol, sounds } from './awake.ts';
import {
  ALLOW,
  type Door,
  type DoorTo,
  type Now,
  openDoor,
  SEAL,
  SOON,
  type Spot,
} from './door.ts';
import { keep, keptOf, type Place } from './kept.ts';

/** What the frame needs to know that isn't on the page itself. */
export type LiveOptions = {
  readonly record: ElementRecord;
  readonly mode: 'show' | 'edit' | 'still';
  readonly view: 'front' | 'full';
  readonly at?: string;
  /** Under which name the visitor's own small state is kept. */
  readonly kept: Place;
  /** May it be touched, and reached with a key? */
  readonly touch: boolean;
  /** Where elements are served, for a test bench. */
  readonly base?: string;
  /** The name of the frame's state in the page's own styles. */
  readonly look: { readonly frame: string };
};

export type LiveTo = Omit<DoorTo, 'onKeep' | 'onSound'> & {
  onLive?(on: boolean): void;
  onSound?(on: boolean): void;
};

/** A change to a small element loads it anew behind itself; more often than this would only make it flicker. */
export const SWAP_EVERY = 500;
/** After so many starts in a row that failed it stays a still. */
const TRIES = 3;

/** One frame. `loud`: it sounds. `stale`: something changed after it had been told everything. */
type Run = {
  readonly frame: HTMLIFrameElement;
  readonly door: Door;
  loud: boolean;
  stale: boolean;
};

/**
 * One element's life on a page: only a still, then a frame behind it, then the frame alone; asleep out of sight, gone after a
 * while, and back. It owns the frames in `host` (moving a frame in the document would restart it, so React never touches them).
 */
export function live(host: HTMLElement, first: Now, options: LiveOptions, to: LiveTo) {
  const { record } = options;
  const small = record.small === true;
  let now = first;
  let at = options.at ?? '';
  let touch = options.touch;
  let on: Run | null = null;
  let coming: Run | null = null;
  let asleep = false;
  let failures = 0;
  let last = Number.NEGATIVE_INFINITY;
  let waiting: ReturnType<typeof setTimeout> | undefined;
  let gone = false;

  /** Nothing of its sound is left: not here, not at the manager, not in the page's own idea of it. */
  const silence = (run: Run) => {
    if (!run.loud) return;
    run.loud = false;
    sounds(run, null);
    to.onSound?.(false);
    care.again();
  };

  const drop = (run: Run | null) => {
    if (!run) return;
    run.door.end();
    silence(run);
    run.frame.remove();
  };

  const bring = () => {
    waiting = undefined;
    drop(coming);
    last = performance.now();
    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox', SEAL);
    frame.setAttribute('allow', ALLOW);
    // the page's address can be a secret (a private link), so an element never learns where it stands
    frame.referrerPolicy = 'no-referrer';
    frame.inert = true;
    frame.title = record.name;
    frame.className = options.look.frame;
    const { key, version } = record;
    const file = (options.view === 'full' ? record.full : record.front)?.file ?? 'index.html';
    const door = openDoor(
      frame,
      {
        ...now,
        mode: options.mode,
        view: options.view,
        at,
        kept: options.mode === 'still' ? null : keptOf(options.kept),
        home: new URL(embedAt(key, version, '', options.base), location.href).href,
      },
      {
        ...to,
        onReady() {
          if (coming !== run) return;
          const old = on;
          on = run;
          coming = null;
          frame.dataset.on = '';
          frame.inert = !touch;
          // the old one goes one frame later, so there is never a moment with nothing
          requestAnimationFrame(() => drop(old));
          failures = 0;
          if (asleep) run.door.sleep();
          care.ready();
          to.onReady?.();
          to.onLive?.(true);
          if (run.stale) swap();
        },
        onSize(tall) {
          if (on === run) to.onSize?.(tall);
        },
        onAt(place, title) {
          at = place;
          to.onAt?.(place, title);
        },
        onSound(loud) {
          if (loud === run.loud) return;
          if (!loud) return silence(run);
          run.loud = true;
          sounds(run, () => {
            run.door.hush();
            silence(run);
          });
          to.onSound?.(true);
        },
        onKeep: (what) => keep(options.kept, what),
        onFail(why) {
          silence(run);
          frame.remove();
          // out of sight browsers hardly let it work, so being slow there says nothing about it
          const unfair = why === 'slow' && asleep;
          if (!unfair) failures += 1;
          if (coming === run) {
            coming = null;
            // the one that shows is older than the change this one should have brought
            if (on && failures < TRIES) swap();
          }
          if (on === run) {
            on = null;
            to.onLive?.(false);
          }
          if (!on && !coming) {
            const changed = run.stale || waiting !== undefined;
            clearTimeout(waiting);
            waiting = undefined;
            care.failed(unfair || (changed && failures < TRIES));
          }
          to.onFail?.(why);
        },
      },
      small ? SOON.small : SOON.core,
    );
    const run: Run = { frame, door, loud: false, stale: false };
    frame.src = embedAt(key, version, file, options.base);
    coming = run;
    host.append(frame);
  };

  const care = enrol({
    el: host,
    heavy: record.heavy === true,
    wake() {
      asleep = false;
      if (gone) return false;
      if (on) on.door.wake();
      else if (!coming) bring();
      return !on && coming !== null;
    },
    sleep() {
      asleep = true;
      on?.door.sleep();
    },
    rest() {
      clearTimeout(waiting);
      waiting = undefined;
      drop(on);
      drop(coming);
      on = null;
      coming = null;
      to.onLive?.(false);
    },
    busy: () => on?.loud === true,
  });

  /** A small one takes a change by starting anew behind itself, and not more often than the eye can follow. */
  const swap = () => {
    waiting ??= setTimeout(bring, Math.max(0, SWAP_EVERY - (performance.now() - last)));
  };

  return {
    /** A finger, our code or somebody's AI changed it. One that is only a still wakes if it is near, so that the change is seen. */
    now(next: Now) {
      now = next;
      if (!on && !coming) {
        if (failures < TRIES) care.eager(true);
        return;
      }
      if (!small) {
        on?.door.now(next);
        coming?.door.now(next);
        return;
      }
      // the one that is coming takes the newest along, or, when it has been told already, gets there first and then goes again
      if (!coming) return swap();
      if (coming.door.begun) coming.stale = true;
      else coming.door.now(next);
    },
    /** Back and forward in the browser. */
    at(place: string) {
      at = place;
      on?.door.at(place);
      coming?.door.at(place);
    },
    touch(may: boolean) {
      touch = may;
      if (on) on.frame.inert = !may;
    },
    eager: (first: boolean) => care.eager(first),
    spot: (x: number, y: number): Promise<Spot | null> =>
      on ? on.door.spot(x, y) : Promise.resolve(null),
    end() {
      gone = true;
      clearTimeout(waiting);
      care.leave();
      drop(on);
      drop(coming);
      on = null;
      coming = null;
    },
  };
}
