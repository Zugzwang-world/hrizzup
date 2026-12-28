'use client';

import { type ElementRecord, type Json, stillAt } from '@hrizzup/shelf';
import { type CSSProperties, type Ref, useEffect, useImperativeHandle, useRef } from 'react';
import type { FrameFile, Now, Spot } from './door.ts';
import { type FramePage, finished } from './finished.ts';
import css from './frame.module.css';
import { type LiveTo, live } from './live.ts';
import { handOver } from './take.ts';

export type FrameThing = {
  readonly id: string;
  readonly fill?: Json;
  readonly look?: Json;
};

export type FrameHandle = {
  /** Which of the person's things lies under this point (in the frame's own pixels)? */
  spot(x: number, y: number): Promise<Spot | null>;
  /** Wake this one before the others. */
  first(on: boolean): void;
};

export type FrameProps = Omit<LiveTo, 'onTake'> & {
  thing: FrameThing;
  page: FramePage;
  record: ElementRecord;
  files?: { readonly [id: string]: FrameFile };
  docs?: { readonly [id: string]: { readonly bytes: number } };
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
  at?: string;
  /** Where elements are served; only a test bench says so. */
  base?: string;
  ref?: Ref<FrameHandle>;
};

const NARROW = 0.6;
const WIDE = 1.778;

/** One element on a page: its still first, then itself, in a sealed frame. */
export function Frame(props: FrameProps) {
  const { thing, page, record, files, mode = 'show', view = 'front', still, first, base } = props;
  const host = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const running = useRef<ReturnType<typeof live> | null>(null);
  const latest = useRef(props);
  latest.current = props;

  const fill = finished(page, thing.fill, record);
  const [ground = '#ffffff', , ink = '#111111'] = page.look.colours;
  const used = filesIn([fill, thing.look], files);
  const now: Now = {
    fill,
    look: (thing.look ?? {}) as Now['look'],
    files: used,
    page: {
      light: page.look.light,
      ground,
      ink,
      colours: page.look.colours,
      hand: page.look.hand ?? '',
    },
  };
  const sign = JSON.stringify(now);
  const shown = useRef(sign);
  const awake = props.awake !== false;

  // biome-ignore lint/correctness/useExhaustiveDependencies: what changes while it runs goes in through `now`, below
  useEffect(() => {
    if (!awake || !host.current) return;
    const call = () => latest.current;
    const one = live(
      host.current,
      JSON.parse(sign) as Now,
      {
        thing: thing.id,
        record,
        mode,
        view,
        who: {
          name: page.name,
          ...(props.handle ? { handle: props.handle } : {}),
          ...(page.facts?.hours?.zone ? { zone: page.facts.hours.zone } : {}),
        },
        ...(props.docs ? { docs: props.docs } : {}),
        ...(props.at ? { at: props.at } : {}),
        ...(base ? { base } : {}),
        look: { frame: css.live ?? '' },
      },
      {
        onReady: () => call().onReady?.(),
        onLive: (on) => {
          if (on) box.current?.setAttribute('data-live', '');
          else box.current?.removeAttribute('data-live');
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
    return () => {
      running.current = null;
      one.end();
      box.current?.removeAttribute('data-live');
    };
  }, [awake, record, mode, view, thing.id, base]);

  useEffect(() => {
    if (shown.current === sign) return;
    shown.current = sign;
    running.current?.now(JSON.parse(sign) as Now);
  }, [sign]);

  useImperativeHandle(props.ref, () => ({
    spot: (x, y) => running.current?.spot(x, y) ?? Promise.resolve(null),
    first: (on) => running.current?.eager(on),
  }));

  const { size = {}, front } = record;
  const turn = `turn${size.turn ?? 640}` as keyof typeof css;
  const says = !record.small || size.page === true;
  const classes = [
    css.holder,
    says && css.says,
    record.clear && css.clear,
    (props.fills || view === 'full') && css.fills,
    (props.touch ?? mode === 'show') && css.touch,
  ];
  const style = {
    '--narrow': size.narrow ?? NARROW,
    '--wide': size.wide ?? WIDE,
    ...(size.most ? { '--most': `${size.most}px` } : {}),
    ...(front?.tall
      ? { '--tall-phone': `${front.tall.phone}px`, '--tall-laptop': `${front.tall.laptop}px` }
      : {}),
  } as CSSProperties;
  const narrow = still ?? stillAt(record, 0, base);
  const wide = still ? null : stillAt(record, 4000, base);
  const loading = first ? 'eager' : 'lazy';

  return (
    <div className={classes.filter(Boolean).join(' ')} style={style} data-is={record.key}>
      <div className={`${css.box} ${css[turn] ?? ''}`} ref={box}>
        {narrow && view === 'front' ? (
          // The still is one of ours, made in the sizes it is shown in, so the image service has nothing to add.
          // biome-ignore lint/performance/noImgElement: see above
          <img
            className={`${css.still} ${wide && wide !== narrow ? css.onlyNarrow : ''}`}
            src={narrow}
            alt={record.name}
            loading={loading}
            decoding="async"
            {...(first ? { fetchPriority: 'high' as const } : {})}
          />
        ) : null}
        {wide && wide !== narrow && view === 'front' ? (
          // biome-ignore lint/performance/noImgElement: see above
          <img
            className={`${css.still} ${css.onlyWide}`}
            src={wide}
            alt={record.name}
            loading="lazy"
            decoding="async"
          />
        ) : null}
        <div className={css.host} ref={host} />
      </div>
    </div>
  );
}

/** Only the files this one element shows: it never learns of the others. */
function filesIn(things: readonly unknown[], files: FrameProps['files']): Now['files'] {
  if (!files) return {};
  const found: { [id: string]: FrameFile } = {};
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
function absolute(file: FrameFile): FrameFile {
  if (typeof location === 'undefined') return file;
  const whole = (at: string) => new URL(at, location.origin).href;
  return {
    ...file,
    url: whole(file.url),
    ...(file.sizes ? { sizes: file.sizes.map(([wide, at]) => [wide, whole(at)] as const) } : {}),
  };
}
