'use client';

import { clean, type FileFacts, type Page } from '@hrizzup/page';
import { type CSSProperties, useLayoutEffect, useMemo, useRef } from 'react';
import { Sheet } from '@/components/sheet/index.tsx';
import styles from './pictures.module.css';

/** A phone, and a laptop: a website is judged as people will see it. */
const PHONE = 390;
const LAPTOP = 1024;
/** Nothing further down is ever seen in something this small. */
const MOST = 6;

/** The page with only what this is about: one thing by itself, one part, or its first parts. */
function part(page: Page, about: string, room: string): Page {
  const thing = page.things.find((one) => one.id === about);
  const band = page.bands.find((one) => one.id === (thing?.band ?? about));
  const front = { room: '', hidden: undefined };
  const bands = !band
    ? page.bands
        .filter((one) => one.room === room && !one.hidden)
        .slice(0, MOST)
        .map((one) => ({ ...one, room: '' }))
    : [{ ...band, ...front, ...(thing && band.way !== 'full' ? ALONE : {}) }];
  const there = new Set(bands.map((one) => one.id));
  const things = page.things.filter((one) => (thing ? one === thing : there.has(one.band)));
  return clean({ ...page, rooms: [], bands, things } as Page);
}
const ALONE = { way: 'one', title: undefined, wide: undefined, tall: undefined } as const;

/**
 * A page, or a part of one, drawn whole and made small: the same drawing as the real one, so what somebody taps is what they get.
 * It fills the frame it is put in; what it is about comes to the middle.
 */
export function Glimpse({
  page,
  about = 'page',
  files,
  stills,
  wide = false,
  hour,
  room = '',
}: {
  page: Page;
  /** A thing, a band, or `page`. */
  about?: string;
  files: Readonly<Record<string, FileFacts>>;
  stills?: Readonly<Record<string, string>> | undefined;
  /** As on a laptop. */
  wide?: boolean;
  hour?: number | undefined;
  /** Which of its pages is looked at. */
  room?: string | undefined;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const width = wide ? LAPTOP : PHONE;

  useLayoutEffect(() => {
    const [box, node] = [frame.current, inner.current];
    if (!box || !node) return;
    const lie = () => {
      const by = box.clientWidth / width;
      const thing = about.startsWith('t_')
        ? node.querySelector<HTMLElement>(`[data-thing="${about}"]`)
        : null;
      const seen = box.clientHeight / by;
      const from = node.getBoundingClientRect();
      const is = thing?.getBoundingClientRect();
      const now = from.width / width || 1;
      const top = is ? (is.top - from.top) / now : 0;
      const high = is ? is.height / now : 0;
      const spare = Math.max(0, node.offsetHeight - seen);
      const down = is ? Math.min(spare, Math.max(0, top + high / 2 - seen / 2)) : 0;
      node.style.setProperty('--by', String(by));
      // a part as high as the screen is as high as this one
      node.style.setProperty('--seen', `${seen}px`);
      node.style.setProperty('--down', `${-Math.min(down, top)}px`);
    };
    const watch = new ResizeObserver(lie);
    watch.observe(box);
    watch.observe(node);
    lie();
    return () => watch.disconnect();
  }, [about, width]);

  const drawn = useMemo(
    () => (
      <Sheet
        page={part(page, about, room)}
        files={files}
        mode="still"
        awake={false}
        {...(stills ? { stills } : {})}
        {...(hour === undefined ? {} : { hour })}
      />
    ),
    [page, about, files, stills, hour, room],
  );
  return (
    <div ref={frame} className={styles.glimpse} aria-hidden="true">
      <div ref={inner} style={{ width } as CSSProperties} inert>
        {drawn}
      </div>
    </div>
  );
}
