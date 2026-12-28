'use client';

import type { FileFacts, Page, Switches } from '@hrizzup/page';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Sheet } from '@/components/sheet/sheet.tsx';
import styles from './links.module.css';
import { seenPage } from './shows.ts';
import './veil.css';

/** The page as it is on a phone, or on a laptop, drawn whole and made small: every part keeps its place, so its owner knows where to look. */
export function SmallPage({
  page,
  room = '',
  files,
  width,
  at = 390,
  veil,
  tall,
  children,
}: {
  page: Page;
  room?: string;
  files: Readonly<Record<string, FileFacts>>;
  /** How wide it is drawn, in pixels. */
  width: number;
  /** The window it is laid out for, in pixels. */
  at?: number;
  /** What isn't shown: ids of things, and `thing/item`. It fades. */
  veil?: ReadonlySet<string>;
  /** No taller than this: it is drawn smaller until all of it fits. */
  tall?: number;
  /** Lies over it and gets the scale it is drawn at. */
  children?: (inner: HTMLElement, by: number) => React.ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [high, setHigh] = useState(0);
  const [inner, setInner] = useState<HTMLElement | null>(null);
  const by = Math.min(width / at, tall && high ? tall / high : Number.POSITIVE_INFINITY);

  useLayoutEffect(() => {
    const node = box.current;
    if (!node) return;
    setInner(node);
    // In the same frame: letters and pictures that come later make the page taller, and it must never stand over its neighbours.
    const watch = new ResizeObserver(() => flushSync(() => setHigh(node.offsetHeight)));
    watch.observe(node);
    setHigh(node.offsetHeight);
    return () => watch.disconnect();
  }, []);

  useLayoutEffect(() => {
    const node = box.current;
    if (!node) return;
    for (const one of node.querySelectorAll<HTMLElement>('[data-thing]')) {
      const id = one.dataset.thing as string;
      one.toggleAttribute('data-veil', Boolean(veil?.has(id)));
      for (const line of one.querySelectorAll<HTMLElement>('[data-item]')) {
        line.toggleAttribute('data-veil', Boolean(veil?.has(`${id}/${line.dataset.item}`)));
      }
    }
  });

  const drawn = useMemo(
    () => <Sheet page={page} room={room} files={files} mode="still" awake={false} />,
    [page, room, files],
  );
  return (
    <div className={styles.small} style={{ width: at * by, height: high * by || tall }}>
      <div
        ref={box}
        className={styles.inner}
        // Until it is known how tall it is, it isn't seen: it would lie over what stands beside it.
        style={{ width: at, scale: String(by), ...(high ? {} : { visibility: 'hidden' }) }}
        inert
      >
        {drawn}
      </div>
      {inner && high > 0 && children?.(inner, by)}
    </div>
  );
}

const MAIN: Switches = { show: [], hide: [], news: 'show' };

/** What somebody sees first through a link: its first part, whole, without anything the link hides. */
export function FirstLook({
  page,
  files,
  link = MAIN,
}: {
  page: Page;
  files: Readonly<Record<string, FileFacts>>;
  link?: Switches;
}) {
  const seen = useMemo<Page>(() => {
    const seen = seenPage(page, link);
    const first = seen.bands.find((band) => band.room === '');
    return {
      ...seen,
      // At this size nobody sees how its letters are made, so what makes them isn't fetched for it.
      look: { ...seen.look, letters: { ...seen.look.letters, way: 'plain' } },
      rooms: [],
      bands: first ? [first] : [],
      things: seen.things.filter((one) => one.band === first?.id),
    };
  }, [page, link]);
  return <SmallPage page={seen} files={files} width={72} tall={128} />;
}
