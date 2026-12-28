import type { About, FromElement, Why } from './messages.ts';
import { FromElement as FromElementShape, HAND_LIMIT, Hello } from './messages.ts';

/**
 * The page's side of the door (the connection for elements). An element runs in a sealed frame and asks the page for everything
 * through one channel; this file is that channel, and nothing here knows React. One implementation for the studio, a published
 * page, the wall, the marketplace and the photographer.
 */

/** Never `allow-same-origin`: without it the frame has no origin, so no cookie, no storage and no way to our calls. */
export const SEAL = 'allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms';
export const ALLOW = 'autoplay; fullscreen; clipboard-write; screen-wake-lock';

type Bag = { readonly [name: string]: unknown };

/** One of the person's files, as the page holds it (`FileId` and its facts, `@hrizzup/page`). */
export type FrameFile = {
  readonly url: string;
  readonly sizes?: readonly (readonly [number, string])[];
  readonly sort?: string;
  readonly wide?: number;
  readonly tall?: number;
  readonly colours?: readonly string[];
  readonly small?: string;
  readonly seconds?: number;
  readonly bytes?: number;
};

/** The page around the element: what "follow my page" follows. */
export type Around = {
  readonly light: string;
  readonly ground: string;
  readonly ink: string;
  readonly colours: readonly string[];
  readonly hand?: string;
};

export type Now = {
  readonly fill: Bag;
  readonly look: Bag;
  readonly files: { readonly [id: string]: FrameFile };
  readonly page: Around;
};

export type DoorStart = Now & {
  readonly mode: 'show' | 'edit' | 'still';
  readonly view: 'front' | 'full';
  readonly at?: string;
  readonly who: { readonly name: string; readonly handle?: string; readonly zone?: string };
  readonly docs?: { readonly [id: string]: { readonly bytes: number } };
  readonly kept?: unknown;
  readonly calm?: boolean;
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
  onGive?(file: Blob, sort: string): Answer<{ file: FrameFile & { id: string } }>;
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
  /** Something changed. Only for elements that can redraw while they run (core elements). */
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
const CALM_FLOOD = 240; // messages in two seconds an element may send; players and sizes stay far below
const TALLEST = 6000;
const LARGEST_KEPT = 4096;

/**
 * A touch inside a frame counts for the page around it, so what a person started can be told from what code started. `lately` is
 * for what leaves the page (a file); for the rest it is enough that somebody has touched something at all.
 */
const touched = (lately = false) => {
  const { userActivation } = navigator as Navigator & {
    userActivation?: { isActive: boolean; hasBeenActive: boolean };
  };
  if (!userActivation) return true;
  return lately ? userActivation.isActive : userActivation.hasBeenActive;
};

export function openDoor(frame: HTMLIFrameElement, start: DoorStart, to: DoorTo): Door {
  let port: MessagePort | null = null;
  let over = false;
  let ready = false;
  let loads = 0;
  let count = 0;
  let since = performance.now();
  let tall = 0;
  let sizing: ReturnType<typeof setTimeout> | undefined;
  let refs = 0;
  let latest: Now = start;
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

  const hear = (message: FromElement) => {
    switch (message.do) {
      case 'ready':
        if (ready) return;
        ready = true;
        clearTimeout(slow);
        to.onReady?.();
        return;
      case 'broken':
        if (!ready) fail('broken');
        return;
      case 'size': {
        if (!Number.isFinite(message.tall)) return;
        tall = Math.round(Math.min(TALLEST, Math.max(40, message.tall)));
        // at most five a second, and always the last one
        sizing ??= setTimeout(() => {
          sizing = undefined;
          if (!over) to.onSize?.(tall);
        }, 200);
        return;
      }
      case 'open':
        if (touched()) to.onOpen?.(message.at ?? '');
        return;
      case 'at':
        to.onAt?.(message.at, message.title);
        return;
      case 'go':
        if (touched()) to.onGo?.(message.to);
        return;
      case 'ask':
        if (touched()) to.onAsk?.(message.about);
        return;
      case 'sound':
        to.onSound?.(message.on);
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
        const id = `p${++refs}`;
        const player = to.onPlayer?.(message.link, message.box, (now) =>
          send({ do: 'player-is', id, ...now }),
        );
        if (!player) return answer(message.ref, refuse);
        players.set(id, player);
        return answer(message.ref, { id });
      }
      case 'player-do': {
        const player = players.get(message.id);
        if (!player) return;
        if (message.act === 'seek') player.seek(message.at ?? 0);
        else if (message.act === 'move' && message.box) player.move(message.box);
        else if (message.act === 'play') player.play();
        else if (message.act === 'pause') player.pause();
        else if (message.act === 'close') {
          player.close();
          players.delete(message.id);
        }
        return;
      }
      case 'take':
        if (!touched(true) || message.file.size > HAND_LIMIT) return answer(message.ref, refuse);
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

  const heard = (event: MessageEvent) => {
    if (over) return;
    const time = performance.now();
    if (time - since > 2000) {
      since = time;
      count = 0;
    }
    if (++count > CALM_FLOOD) return fail('flood');
    const message = FromElementShape.safeParse(event.data);
    if (message.success) hear(message.data);
  };

  const hello = (event: MessageEvent) => {
    if (over || port || event.source !== frame.contentWindow) return;
    if (!Hello.safeParse(event.data).success) return;
    const channel = new MessageChannel();
    port = channel.port1;
    port.onmessage = heard;
    const { width, height } = frame.getBoundingClientRect();
    const { calm, ...rest } = start;
    const edit = start.mode === 'edit';
    const message = {
      hz: 1,
      do: 'start',
      at: '',
      kept: null,
      docs: {},
      ...rest,
      ...latest,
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

  const end = () => {
    over = true;
    clearTimeout(slow);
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
  const slow = setTimeout(() => fail('slow'), PATIENCE);

  return {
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
    at: (at) => send({ do: 'at', at }),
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
