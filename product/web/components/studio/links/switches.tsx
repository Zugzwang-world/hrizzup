'use client';

import { bandsOf, type FileFacts, type Page, thingsOf } from '@hrizzup/page';
import { useLayoutEffect, useMemo, useState } from 'react';
import { Icon } from '@/components/ui/icons.tsx';
import { linkWords } from '@/content/words/studio-links.ts';
import type { Link } from '../calls.ts';
import styles from './links.module.css';
import { named, partName } from './names.ts';
import { linesOf, seenBy, switchBand, switchThings, type Turned } from './shows.ts';
import { SmallPage } from './small-page.tsx';

type Laid = { id: string; left: number; top: number; width: number; height: number };

/** The page itself with a switch on every part: tap something and it fades, this link doesn't show it. */
export function Switches({
  page,
  room,
  files,
  link,
  width,
  at,
  change,
  openLines,
}: {
  page: Page;
  room: string;
  files: Readonly<Record<string, FileFacts>>;
  link: Link;
  width: number;
  /** The window it is laid out for, in pixels. */
  at: number;
  change: (turned: Turned) => void;
  openLines: (thing: string) => void;
}) {
  // What its owner hid on the page itself is on no link, so nothing here offers it.
  const seen = useMemo<Page>(
    () => ({
      ...page,
      bands: page.bands.filter((one) => !one.hidden),
      things: page.things.filter((one) => !one.hidden),
    }),
    [page],
  );
  const bands = bandsOf(seen, room).filter((band) => thingsOf(seen, band.id).length > 0);
  const { thing: on, isOn } = seenBy(seen, link);
  const veil = new Set<string>();
  for (const thing of seen.things) {
    if (!on(thing)) veil.add(thing.id);
    else
      for (const { key } of linesOf(seen, thing)) {
        if (!isOn(key)) veil.add(`${thing.id}/${key.split('/')[1]}`);
      }
  }

  return (
    <div className={styles.switches} style={{ width: width + GUTTER }}>
      <SmallPage page={seen} room={room} files={files} width={width} at={at} veil={veil}>
        {(inner, by) => (
          <Over
            inner={inner}
            by={by}
            things={bands.flatMap((band) =>
              thingsOf(seen, band.id).map((thing) => {
                const on = !veil.has(thing.id);
                const lines = linesOf(seen, thing);
                return {
                  id: thing.id,
                  name: named(seen, thing).name,
                  on,
                  lines: lines.length > 1 ? lines.length : 0,
                  shown: lines.filter((line) => isOn(line.key)).length,
                };
              }),
            )}
            bands={bands.map((band, at) => {
              const things = thingsOf(seen, band.id);
              const on = things.filter((thing) => !veil.has(thing.id)).length;
              return {
                id: band.id,
                name: partName(seen, band, at),
                on: on === 0 ? false : on === things.length ? true : ('mixed' as const),
              };
            })}
            tap={(id, on) => change(switchThings(seen, link, [id], on))}
            whole={(id, on) => change(switchBand(seen, link, id, on))}
            openLines={openLines}
          />
        )}
      </SmallPage>
    </div>
  );
}

/** The room beside the page where the switches of whole parts stand. */
export const GUTTER = 64;
/** No two switches closer than a finger is wide. */
const APART = 46;

function Over({
  inner,
  by,
  things,
  bands,
  tap,
  whole,
  openLines,
}: {
  inner: HTMLElement;
  by: number;
  things: readonly { id: string; name: string; on: boolean; lines: number; shown: number }[];
  bands: readonly { id: string; name: string; on: boolean | 'mixed' }[];
  tap: (id: string, on: boolean) => void;
  whole: (id: string, on: boolean) => void;
  openLines: (id: string) => void;
}) {
  const [laid, setLaid] = useState<ReadonlyMap<string, Laid>>(new Map());
  // biome-ignore lint/correctness/useExhaustiveDependencies: another width lays everything anew
  useLayoutEffect(() => {
    const lay = () => {
      const zero = inner.getBoundingClientRect();
      const found = new Map<string, Laid>();
      for (const node of inner.querySelectorAll<HTMLElement>('[data-thing], [data-band]')) {
        const id = (node.dataset.thing ?? node.dataset.band) as string;
        const rect = node.getBoundingClientRect();
        found.set(id, {
          id,
          left: rect.left - zero.left,
          top: rect.top - zero.top,
          width: rect.width,
          height: rect.height,
        });
      }
      setLaid(found);
    };
    lay();
    const watch = new ResizeObserver(lay);
    watch.observe(inner);
    return () => watch.disconnect();
  }, [inner, by]);

  let low = 0;
  return (
    <>
      {things.map((one) => {
        const box = laid.get(one.id);
        if (!box) return null;
        return (
          <button
            key={one.id}
            type="button"
            className={styles.part}
            aria-pressed={one.on}
            aria-label={one.name}
            style={{
              left: box.left,
              top: box.top,
              width: box.width,
              height: box.height,
              // A line of words over a photo lies above it for the finger too.
              zIndex: 1 + Math.round(1e6 / Math.max(box.width * box.height, 1)),
            }}
            onClick={() => tap(one.id, !one.on)}
          />
        );
      })}
      {things.map((one) => {
        const box = laid.get(one.id);
        if (!box) return null;
        if (!one.on) {
          return (
            <i key={one.id} className={styles.gone} style={{ left: box.left, top: box.top }}>
              <Icon name="hide" size={18} />
            </i>
          );
        }
        if (!one.lines) return null;
        return (
          <button
            key={one.id}
            type="button"
            className={styles.lines}
            aria-label={linkWords.linesOf(one.name)}
            style={{ left: box.left + box.width, top: box.top }}
            onClick={() => openLines(one.id)}
          >
            <span>{linkWords.lines(one.shown, one.lines)}</span>
          </button>
        );
      })}
      {bands.map((one) => {
        const box = laid.get(one.id);
        if (!box) return null;
        const top = Math.max(box.top, low);
        const height = Math.max(box.top + box.height - top, APART);
        low = top + height;
        return (
          <div key={one.id} className={styles.side} style={{ top, height }}>
            <i className={styles.bracket} />
            <input
              type="checkbox"
              className={styles.knob}
              ref={(node) => {
                if (node) node.indeterminate = one.on === 'mixed';
              }}
              checked={one.on !== false}
              aria-label={linkWords.whole(one.name)}
              onChange={() => whole(one.id, one.on === false)}
            />
          </div>
        );
      })}
    </>
  );
}
