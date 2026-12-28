import type { FileFacts, Files } from '@hrizzup/page';
import type { About, FromElement, Why } from './messages.ts';
import { FromElement as FromElementShape, HAND_LIMIT, Hello } from './messages.ts';
import { nameFor } from './take.ts';
import { lastTouchIn, touchIn, watchTouches } from './touch.ts';

/**
 * The page's side of the door (the connection for elements). An element runs in a sealed frame and asks the page for everything
 * through one channel; this file is that channel, and nothing here knows React. One implementation for the studio, a published
 * page, the wall, the marketplace and the photographer.
 */

/** Never `allow-same-origin`: without it the frame has no origin, so no cookie, no storage and no way to our calls. */
export const SEAL = 'allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms';
export const ALLOW = 'autoplay; fullscreen; clipboard-write; screen-wake-lock';

type Bag = { readonly [name: string]: unknown };

/** The page around the element: what "follow my page" follows. */
export type Around = {
  readonly light: string;
  readonly ground: string;
  readonly ink: string;
  readonly colours: readonly string[];
  readonly hand?: string;
};

/** Everything about an element that can change while it runs. */
export type Now = {
  readonly fill: Bag;
  readonly look: Bag;
  readonly files: Files;
  readonly page: Around;
  readonly who: { readonly name: string; readonly handle?: string; readonly zone?: string };
  readonly docs: { readonly [id: string]: { readonly bytes: number } };
};

export type DoorStart = Now & {
  readonly mode: 'show' | 'edit' | 'still';
  readonly view: 'front' | 'full';
  readonly at?: string;
  readonly kept?: unknown;
  readonly calm?: boolean;
  /** The whole address of the element's own folder. It isn't told. */
  readonly home: string;
};

type Answer<T> = Promise<T | { why: Why }>;

export type DoorTo = {
  onReady?(): void;
  onSize?(tall: number): void;
  onOpen?(at: string): void;
  onAt?(at: string, title?: string): void;
  onGo?(to: string): void;
  onAsk?(about: About): void;
  onSound?(on: boolean): void;
  onKeep?(what: unknown): void;
  onDoc?(id: string): Answer<{ body: unknown }>;
  onChange?(set: Bag, says?: string): Answer<{ ok: true }>;
  onGive?(file: Blob, sort: string): Answer<{ file: FileFacts }>;
  onSaveDoc?(body: unknown): Answer<{ id: string }>;
  onRead?(link: string): Answer<{ sort: string; body: string }>;
  onTake?(file: Blob, name: string): void;
  onPlayer?(link: string, box: Box, is: (now: PlayerNow) => void): Player | null;
  /** It broke, flooded us or went somewhere else. The still comes back and stays. */
  onFail?(why: 'slow' | 'broken' | 'flood' | 'left'): void;
};

export type Box = readonly [number, number, number, number];
export type PlayerNow = { readonly playing: boolean; readonly at: number; readonly long: number };
export type Player = {
  play(): void;
  pause(): void;
  seek(at: number): void;
  move(box: Box): void;
  close(): void;
};

export type Spot = { readonly at: string; readonly box?: Box };

export type Door = {
  /** It has been told everything. Until then a change goes into what it will be told. */
  readonly begun: boolean;
  /** Something changed. Once it has begun, only an element that can redraw while it runs takes notice (core elements). */
  now(next: Now): void;
  sleep(): void;
  wake(): void;
  hush(): void;
  at(at: string): void;
  /** Which of the person's things lies under this point of the frame? `null` where it can't say (a drawing). */
  spot(x: number, y: number): Promise<Spot | null>;
  end(): void;
};

/** The still stands there from the first moment, so a slow line only means that it stands there longer. After this it stays. */
export const PATIENCE = 20_000;
/** From `start` to `ready`. A small element fetches its pictures only then, and over a slow line. */
export const SOON = { core: 4000, small: 8000 } as const;
const CALM_FLOOD = 240; // messages in two seconds an element may send; players and sizes stay far below
const TALLEST = 6000;
/** An element that keeps changing its height by itself, back and forth, pulls the page about: after so many it keeps the tallest. */
const JUMPS = 10;
const LARGEST_KEPT = 4096;

export function openDoor(
  frame: HTMLIFrameElement,
  start: DoorStart,
  to: DoorTo,
  soon: number = SOON.core,
): Door {
  watchTouches();
  let port: MessagePort | null = null;
  let over = false;
  let ready = false;
  let loads = 0;
  let count = 0;
  let since = performance.now();
  let refs = 0;
  const { calm, home, at: first = '', ...told } = start;
  let latest: Now = told;
  let place = first;
  const spots = new Map<string, (spot: Spot | null) => void>();
  const players = new Map<string, Player>();

  const send = (message: Bag) => {
    if (port && !over) port.postMessage(message);
  };
  const answer = (ref: unknown, result: object) => {
    if (ref === undefined) return;
    send(
      'why' in result
        ? { do: 'answer', ref, ok: false, ...result }
        : { do: 'answer', ref, ok: true, ...result },
    );
  };
  const fail = (why: 'slow' | 'broken' | 'flood' | 'left') => {
    if (over) return;
    end();
    to.onFail?.(why);
  };
  const refuse = { why: 'not-allowed' } as const;
  const later = async (ref: unknown, work: Answer<object> | undefined) => {
    if (!work) return answer(ref, refuse);
    try {
      answer(ref, await work);
    } catch {
      answer(ref, { why: 'busy' });
    }
  };

  /** Is this what a person did, in this element, just now? One touch opens, asks, goes, takes and plays at most once each. */
  const used = new Map<FromElement['do'], number>();
  const meant = (what: FromElement['do']) => {
    const touch = ready ? touchIn(frame) : null;
    if (touch === null || used.get(what) === touch) return false;
    used.set(what, touch);
    return true;
  };

  /** One of the person's pictures that this element shows, or one from its own folder, as a whole address. Nothing else. */
  const pictureOf = (picture: string): string | undefined => {
    const { files } = latest;
    const file = Object.hasOwn(files, picture)
      ? files[picture]
      : Object.values(files).find(
          (one) => one.url === picture || one.sizes?.some(([, at]) => at === picture),
        );
    if (file) return file.sort === 'sound' || file.sort === 'model' ? undefined : picture;
    if (/^f_\w+$/.test(picture)) return undefined;
    const whole = URL.canParse(picture, home) ? new URL(picture, home).href : '';
    return whole.startsWith(home) ? whole : undefined;
  };

  /** The part of a box that lies in the frame, or `null` when nothing of it does. */
  const inside = ([x, y, w, h]: Box): Box | null => {
    const { width, height } = frame.getBoundingClientRect();
    const [left, right] = [Math.max(0, x), Math.min(width, x + w)];
    const [top, bottom] = [Math.max(0, y), Math.min(height, y + h)];
    return right - left >= 1 && bottom - top >= 1 ? [left, top, right - left, bottom - top] : null;
  };

  let asked = 0;
  let sizing: ReturnType<typeof setTimeout> | undefined;
  /** The height it stands at, and what has happened since somebody last touched it or its width changed. */
  const height = { is: 0, changes: 0, tallest: 0, width: 0, touch: null as number | null };
  const stand = () => {
    sizing = undefined;
    if (over || !asked) return;
    const width = Math.round(frame.getBoundingClientRect().width);
    const touch = lastTouchIn(frame);
    if (width !== height.width || touch !== height.touch)
      Object.assign(height, { width, touch, changes: 0, tallest: 0 });
    height.tallest = Math.max(height.tallest, asked);
    const tall = height.changes < JUMPS ? asked : height.tallest;
    if (tall === height.is) return;
    height.is = tall;
    height.changes += 1;
    to.onSize?.(tall);
  };

  const hear = (message: FromElement) => {
    switch (message.do) {
      case 'ready':
        if (ready) return;
        ready = true;
        clearTimeout(clock);
        to.onReady?.();
        stand();
        return;
      case 'broken':
        if (!ready) fail('broken');
        return;
      case 'size': {
        if (!Number.isFinite(message.tall)) return;
        asked = Math.round(Math.min(TALLEST, Math.max(40, message.tall)));
        // at most five a second, and always the last one; before it is ready the still stands there at its own height
        if (ready) sizing ??= setTimeout(stand, 200);
        return;
      }
      case 'open':
        if (meant('open')) to.onOpen?.(message.at ?? '');
        return;
      case 'at':
        if (start.view !== 'full') return;
        place = message.at;
        to.onAt?.(message.at, message.title);
        return;
      case 'go':
        if (meant('go')) to.onGo?.(message.to);
        return;
      case 'ask': {
        const { picture, ...about } = message.about;
        const ours = picture === undefined ? undefined : pictureOf(picture);
        if (meant('ask')) to.onAsk?.(ours === undefined ? about : { ...about, picture: ours });
        return;
      }
      case 'sound':
        // browsers let nothing sound before a touch, so this one can't be true
        if (!message.on || lastTouchIn(frame) !== null) to.onSound?.(message.on);
        return;
      case 'keep': {
        const size = JSON.stringify(message.what ?? null).length;
        if (size <= LARGEST_KEPT) to.onKeep?.(message.what);
        return;
      }
      case 'doc':
        void later(message.ref, to.onDoc?.(message.id));
        return;
      case 'player': {
        if (players.size >= 4) return answer(message.ref, { why: 'full' });
        const box = inside(message.box);
        if (!box || !meant('player')) return answer(message.ref, refuse);
        const id = `p${++refs}`;
        const player = to.onPlayer?.(message.link, box, (now) =>
          send({ do: 'player-is', id, ...now }),
        );
        if (!player) return answer(message.ref, refuse);
        players.set(id, player);
        return answer(message.ref, { id });
      }
      case 'player-do': {
        const player = players.get(message.id);
        if (!player) return;
        const box = message.box && inside(message.box);
        if (message.act === 'seek') player.seek(Math.max(0, message.at ?? 0));
        else if (message.act === 'move' && box) player.move(box);
        else if (message.act === 'play') player.play();
        else if (message.act === 'pause') player.pause();
        else if (message.act === 'close') {
          player.close();
          players.delete(message.id);
        }
        return;
      }
      case 'take':
        if (message.file.size > HAND_LIMIT || !nameFor(message.name) || !meant('take'))
          return answer(message.ref, refuse);
        to.onTake?.(message.file, message.name);
        return answer(message.ref, {});
      case 'spot-is': {
        const done = spots.get(String(message.ref));
        spots.delete(String(message.ref));
        done?.(
          message.at ? { at: message.at, ...(message.box ? { box: message.box } : {}) } : null,
        );
        return;
      }
      default:
        break;
    }
    // what is left changes the page, and only its owner's own screen may
    if (start.mode !== 'edit') return answer(message.ref, refuse);
    switch (message.do) {
      case 'change':
        void later(message.ref, to.onChange?.(message.set, message.says));
        return;
      case 'give':
        if (message.file.size > HAND_LIMIT) return answer(message.ref, { why: 'too-big' });
        void later(message.ref, to.onGive?.(message.file, message.sort));
        return;
      case 'save-doc':
        if (JSON.stringify(message.body ?? null).length > 262_144)
          return answer(message.ref, { why: 'too-big' });
        void later(message.ref, to.onSaveDoc?.(message.body));
        return;
      case 'read':
        void later(message.ref, to.onRead?.(message.link));
        return;
    }
  };

  /** Counts everything the frame says, on either way in, before anything looks at it. */
  const floods = () => {
    const time = performance.now();
    if (time - since > 2000) {
      since = time;
      count = 0;
    }
    if (++count <= CALM_FLOOD) return false;
    fail('flood');
    return true;
  };

  const heard = (event: MessageEvent) => {
    if (over || floods()) return;
    try {
      const message = FromElementShape.safeParse(event.data);
      if (message.success) hear(message.data);
    } catch {
      // there is something in it nobody can write down (a loop, a BigInt): as good as not said, but it isn't left waiting
      const ref = (event.data as { ref?: unknown } | null)?.ref;
      if (typeof ref === 'string' || typeof ref === 'number') answer(ref, refuse);
    }
  };

  const hello = (event: MessageEvent) => {
    if (over || !event.source || event.source !== frame.contentWindow || floods()) return;
    if (!Hello.safeParse(event.data).success) return;
    // an element says it once, so whoever says it again in the same frame is somebody else, and gets no start
    if (port) return fail('left');
    clearTimeout(clock);
    clock = setTimeout(late, soon);
    const channel = new MessageChannel();
    port = channel.port1;
    port.onmessage = heard;
    const { width, height } = frame.getBoundingClientRect();
    const edit = start.mode === 'edit';
    const message = {
      hz: 1,
      do: 'start',
      kept: null,
      ...told,
      ...latest,
      at: place,
      me: { owner: edit },
      room: {
        wide: Math.round(width),
        tall: Math.round(height),
        touch: matchMedia('(pointer: coarse)').matches,
        calm: calm ?? matchMedia('(prefers-reduced-motion: reduce)').matches,
      },
      can: [
        ...(to.onAsk ? ['ask'] : []),
        ...(to.onPlayer ? ['player'] : []),
        'doc',
        'take',
        ...(edit ? ['give', 'change', ...(to.onRead ? ['read'] : [])] : []),
      ],
    };
    // the frame has no origin of its own, so there is none to name; the port goes to this one window only
    frame.contentWindow?.postMessage(message, '*', [channel.port2]);
  };

  const loaded = () => {
    // a second load means it went somewhere else by itself
    if (++loads > 1) fail('left');
  };

  const late = () => {
    // in a tab nobody looks at, browsers draw nothing, so it can't get ready there
    if (document.hidden) clock = setTimeout(late, soon);
    else fail('slow');
  };

  const end = () => {
    over = true;
    clearTimeout(clock);
    clearTimeout(sizing);
    window.removeEventListener('message', hello);
    frame.removeEventListener('load', loaded);
    for (const player of players.values()) player.close();
    players.clear();
    for (const done of spots.values()) done(null);
    spots.clear();
    port?.close();
    port = null;
  };

  window.addEventListener('message', hello);
  frame.addEventListener('load', loaded);
  let clock = setTimeout(late, PATIENCE);

  return {
    get begun() {
      return port !== null;
    },
    now: (next) => {
      latest = next;
      send({ do: 'now', ...next });
    },
    sleep: () => send({ do: 'sleep' }),
    wake: () => send({ do: 'wake' }),
    hush: () => {
      send({ do: 'hush' });
      for (const player of players.values()) player.pause();
    },
    at: (at) => {
      if (at === place) return; // it said so itself
      place = at;
      send({ do: 'at', at });
    },
    spot: (x, y) =>
      new Promise((done) => {
        if (!port || over) return done(null);
        const ref = `s${++refs}`;
        spots.set(ref, done);
        send({ do: 'spot', ref, x, y });
        setTimeout(() => {
          if (spots.delete(ref)) done(null);
        }, 300);
      }),
    end,
  };
}
