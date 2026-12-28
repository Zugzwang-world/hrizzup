'use client';

import { contrast, type Hex, READABLE } from '@hrizzup/core';
import {
  type FileFacts,
  type Files,
  isObject,
  type Page,
  resolve,
  type Thing,
} from '@hrizzup/page';
import { type ElementRecord, stillAt } from '@hrizzup/shelf';
import {
  type CSSProperties,
  type Ref,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { preload } from 'react-dom';
import { Ahead } from './ahead.tsx';
import type { Now, Spot } from './door.ts';
import css from './frame.module.css';
import { type LiveTo, live } from './live.ts';
import { holdsOf, lookOf } from './look.ts';
import { handOver } from './take.ts';

export type FrameHandle = {
  /** Which of the person's things lies under this point (in the frame's own pixels)? */
  spot(x: number, y: number): Promise<Spot | null>;
  /** Wake this one before the others, as soon as it is near. */
  first(on: boolean): void;
};

export type FrameProps = Omit<LiveTo, 'onTake'> & {
  thing: Thing;
  page: Page;
  record: ElementRecord;
  files?: Files;
  docs?: Now['docs'];
  /** Whose page it is: `hrizzup.com/<handle>`. */
  handle?: string;
  mode?: 'show' | 'edit' | 'still';
  view?: 'front' | 'full';
  /** `false` never wakes it: only the still shows. Otherwise it wakes when it is near and there is room. */
  awake?: boolean;
  /** The photograph of this very thing. Without one, the element's own still from the shelf stands in. */
  still?: string | null;
  /** On the first screen: its still is asked for at once. */
  first?: boolean;
  /** It fills its band instead of bringing its own height. */
  fills?: boolean;
  /** May it be touched? In the studio a touch usually means the page, not the element. */
  touch?: boolean;
  /** In the full view: the place in it that the address names. */
  at?: string;
  /** Where elements are served; only a test bench says so. */
  base?: string;
  ref?: Ref<FrameHandle>;
};

const NARROW = 0.6;
const WIDE = 1.778;
const TURN = 640;

/** One element on a page: its still first, then itself, in a sealed frame. */
export function Frame(props: FrameProps) {
  const { thing, page, record, files, mode = 'show', view = 'front', still, first, base } = props;
  const host = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const running = useRef<ReturnType<typeof live> | null>(null);
  const latest = useRef(props);
  latest.current = props;

  const filled = resolve(page, thing, record);
  const fill = isObject(filled) ? filled : {};
  const chosen = isObject(thing.look) ? thing.look : {};
  const look = lookOf(record, chosen);
  const [ground, paper, ink] = page.look.colours;
  const zone = page.facts.hours?.zone;
  const now: Now = {
    fill,
    look,
    files: filesIn([fill, look], files),
    page: {
      light: page.look.light,
      ground,
      ink,
      colours: page.look.colours,
      hand: page.look.hand,
    },
    who: {
      name: page.name,
      ...(props.handle ? { handle: props.handle } : {}),
      ...(zone ? { zone } : {}),
    },
    docs: props.docs ?? {},
  };
  const sign = JSON.stringify(now);
  const shown = useRef(sign);
  const awake = props.awake !== false;
  const touch = props.touch ?? mode === 'show';

  // biome-ignore lint/correctness/useExhaustiveDependencies: only another element, or another way of showing it, starts it anew; what changes while it runs goes in below
  useEffect(() => {
    if (!awake || !host.current) return;
    const call = () => latest.current;
    const one = live(
      host.current,
      JSON.parse(sign) as Now,
      {
        record,
        mode,
        view,
        touch,
        kept: { page: props.handle ?? page.name, thing: thing.id, element: record.key },
        ...(props.at ? { at: props.at } : {}),
        ...(base ? { base } : {}),
        look: { frame: css.live ?? '' },
      },
      {
        onReady: () => call().onReady?.(),
        onLive: (on) => {
          if (on) box.current?.setAttribute('data-live', '');
          else asStill(box.current);
          call().onLive?.(on);
        },
        onSize: (tall) => {
          box.current?.style.setProperty('--tall-now', `${tall}px`);
          call().onSize?.(tall);
        },
        onOpen: (at) => call().onOpen?.(at),
        onAt: (at, title) => call().onAt?.(at, title),
        onGo: (to) => call().onGo?.(to),
        ...(props.onAsk ? { onAsk: (about) => call().onAsk?.(about) } : {}),
        onSound: (on) => call().onSound?.(on),
        onDoc: (id) => call().onDoc?.(id) ?? Promise.resolve({ why: 'not-found' }),
        onChange: (set, says) =>
          call().onChange?.(set, says) ?? Promise.resolve({ why: 'not-allowed' }),
        onGive: (file, sort) =>
          call().onGive?.(file, sort) ?? Promise.resolve({ why: 'not-allowed' }),
        onSaveDoc: (body) => call().onSaveDoc?.(body) ?? Promise.resolve({ why: 'not-allowed' }),
        ...(props.onRead
          ? { onRead: (link) => call().onRead?.(link) ?? Promise.resolve({ why: 'not-allowed' }) }
          : {}),
        ...(props.onPlayer
          ? { onPlayer: (link, at, is) => call().onPlayer?.(link, at, is) ?? null }
          : {}),
        onTake: (file, name) => void handOver(file, name),
        onFail: (why) => call().onFail?.(why),
      },
    );
    shown.current = sign;
    running.current = one;
    const stood = box.current;
    return () => {
      running.current = null;
      one.end();
      asStill(stood);
    };
  }, [awake, record.key, record.version, mode, view, thing.id, base]);

  useEffect(() => {
    if (shown.current === sign) return;
    shown.current = sign;
    running.current?.now(JSON.parse(sign) as Now);
  }, [sign]);
  useEffect(() => running.current?.at(props.at ?? ''), [props.at]);
  useEffect(() => running.current?.touch(touch), [touch]);

  useImperativeHandle(props.ref, () => ({
    spot: (x, y) => running.current?.spot(x, y) ?? Promise.resolve(null),
    first: (on) => running.current?.eager(on),
  }));

  const { size = {}, front } = record;
  const turn = size.turn ?? TURN;
  const fills = props.fills || view === 'full';
  /** It says how tall it is, unless it fills its band or the whole window. */
  const says = !fills && (!record.small || size.page === true);
  const classes = [
    css.holder,
    says && css.says,
    record.clear && css.clear,
    fills && css.fills,
    touch && css.touch,
  ];
  const style = {
    '--narrow': size.narrow ?? NARROW,
    '--wide': size.wide ?? WIDE,
    ...(size.most ? { '--most': `${size.most}px` } : {}),
    ...(front?.tall
      ? { '--tall-phone': `${front.tall.phone}px`, '--tall-laptop': `${front.tall.laptop}px` }
      : {}),
  } as CSSProperties;

  const photo = (turn: number) => (view === 'full' ? null : (still ?? stillAt(record, turn, base)));

  return (
    <div className={classes.filter(Boolean).join(' ')} style={style} data-is={record.key}>
      <div className={`${css.box} ${css[`turn${turn}`] ?? ''}`} ref={box}>
        {record.small || still ? (
          <Still
            name={record.name}
            narrow={photo(0)}
            wide={photo(turn)}
            colours={{ background: paper, color: readableOn(paper, ink) }}
            {...{ turn, first }}
          />
        ) : (
          // its photograph shows an invented owner's things: right in the marketplace, never on a person's page
          <Ahead
            holds={holdsOf(record, fill)}
            files={files}
            first={first}
            style={{ background: ground, color: readableOn(ground, ink) }}
          />
        )}
        <div className={css.host} ref={host} />
      </div>
    </div>
  );
}

/** Back to the still: nothing of the element is left, not even the height it asked for. */
function asStill(box: HTMLElement | null) {
  box?.removeAttribute('data-live');
  box?.style.removeProperty('--tall-now');
}

type StillProps = {
  name: string;
  narrow: string | null;
  wide: string | null;
  colours: { background: string; color: string };
  turn: number;
  first?: boolean | undefined;
};

/**
 * What stands there before the element does, and without any script: its photograph, or, when there is none or it doesn't come, its
 * name on the page's own paper. Stills are ours, made in the sizes they are shown in, so the image service has nothing to add.
 */
function Still({ name, narrow, wide, colours, turn, first }: StillProps) {
  const [lost, setLost] = useState<string>();
  /** One that doesn't come leaves no torn picture. It may have failed before the page was awake to hear of it. */
  const hears = {
    onError: () => setLost(narrow ?? ''),
    ref: (image: HTMLImageElement | null) => {
      if (image?.complete && image.currentSrc && image.naturalWidth === 0) setLost(narrow ?? '');
    },
  };
  if (!narrow || lost === narrow) {
    return (
      <p className={css.stand} style={colours}>
        {name}
      </p>
    );
  }
  const now = first ? { fetchPriority: 'high' as const } : {};
  if (!wide || wide === narrow) {
    return (
      // biome-ignore lint/performance/noImgElement: see above
      <img
        className={css.still}
        src={narrow}
        alt={name}
        loading={first ? 'eager' : 'lazy'}
        decoding="async"
        {...hears}
        {...now}
      />
    );
  }
  // Which of the two shows hangs on the box, which only the styles know, and a browser fetches a lazy one only when it shows. On the
  // first screen the window's width tells it early enough.
  if (first) {
    const early = { as: 'image', fetchPriority: 'high' } as const;
    preload(narrow, { ...early, media: `(max-width: ${turn - 0.02}px)` });
    preload(wide, { ...early, media: `(min-width: ${turn}px)` });
  }
  return [[narrow, css.onlyNarrow] as const, [wide, css.onlyWide] as const].map(([src, only]) => (
    // biome-ignore lint/performance/noImgElement: see above
    <img
      key={src}
      className={`${css.still} ${only}`}
      src={src}
      alt={name}
      loading="lazy"
      decoding="async"
      {...hears}
      {...now}
    />
  ));
}

/** The page's own ink where it can be read on this paper, otherwise black or white. */
function readableOn(paper: string, ink: string): string {
  // a colour nobody can work with is no reason to lose the page
  if (![paper, ink].every((one) => /^#[0-9a-f]{6}$/i.test(one))) return ink;
  const reads = (colour: string) => contrast(colour as Hex, paper as Hex) >= READABLE;
  return reads(ink) ? ink : reads('#000000') ? '#000000' : '#ffffff';
}

/** Only the files this one element shows: it never learns of the others. */
function filesIn(things: readonly unknown[], files: Files | undefined): Files {
  if (!files) return {};
  const found: Files = {};
  const look = (value: unknown): void => {
    if (typeof value === 'string') {
      const file = Object.hasOwn(files, value) ? files[value] : undefined;
      if (file) found[value] = absolute(file);
    } else if (Array.isArray(value)) value.forEach(look);
    else if (value && typeof value === 'object') Object.values(value).forEach(look);
  };
  things.forEach(look);
  return found;
}

/** Inside a sealed frame an address without a host means the frame's own folder. */
function absolute(file: FileFacts): FileFacts {
  if (typeof location === 'undefined') return file;
  const whole = (at: string) => new URL(at, location.origin).href;
  return {
    ...file,
    url: whole(file.url),
    ...(file.sizes ? { sizes: file.sizes.map(([wide, at]) => [wide, whole(at)]) } : {}),
  };
}
