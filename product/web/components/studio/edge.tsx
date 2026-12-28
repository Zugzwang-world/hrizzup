'use client';

import type { Thing } from '@hrizzup/page';
import { newId } from '@hrizzup/page';
import { useLayoutEffect, useRef, useState } from 'react';
import { says } from '@/content/words/studio.ts';
import { span } from './acts.ts';
import { type Desk, useDesk } from './desk.ts';
import styles from './studio.module.css';
import { thingOf } from './thing.ts';

/** From here on a part lies in its columns; below it, in a phone's, everything has the whole width or half of it. */
const COLUMNS_FROM = 640;

type Tracks = { count: number; each: number; gap: number; left: number };

/** The columns that the thing's part lies in right now. None where there is only one, or where another thing sets the width. */
function tracksOf(desk: Desk, thing: Thing): Tracks | null {
  const node = desk.sheet()?.querySelector(`[data-thing="${thing.id}"]`);
  const cell = node?.closest<HTMLElement>('.hz-cell');
  const lay = cell?.parentElement;
  if (!cell || !lay || cell.querySelector('[data-thing]') !== node) return null;
  if (lay.clientWidth < COLUMNS_FROM) return null;
  const { display, gridTemplateColumns, columnGap } = getComputedStyle(lay);
  const each = display === 'grid' ? gridTemplateColumns.split(' ').map(Number.parseFloat) : [];
  if (each.length < 2 || !each[0]) return null;
  return {
    count: Math.min(each.length, 4),
    each: each[0],
    gap: Number.parseFloat(columnGap) || 0,
    left: cell.getBoundingClientRect().left,
  };
}

/** How many columns end nearest to where the hand is. */
export const nearest = ({ count, each, gap, left }: Tracks, x: number): number =>
  Math.min(count, Math.max(1, Math.round((x - left + gap) / (each + gap))));

/** The right edge of something that stands in columns: pulled, it takes more of them or fewer, and everything beside it makes room. */
export function Edge({ thing }: { thing: Thing }) {
  const desk = useDesk();
  const [count, setCount] = useState(0);
  const held = useRef<{ tracks: Tracks; of: string; from: number } | null>(null);
  // The page may lie differently after every step.
  useLayoutEffect(() => setCount(tracksOf(desk, thing)?.count ?? 0));
  if (count < 2) return null;

  const now = Math.min(thing.span ?? 1, count);
  const to = (columns: number, of?: string) => {
    const { page } = desk.draft;
    if (columns === (thingOf(page, thing.id)?.span ?? 1)) return;
    const act = span(page, thing.id, columns === 1 ? null : (columns as 2 | 3 | 4));
    desk.step(act, { glide: true, ...(of ? { of } : {}) });
  };
  const end = () => {
    held.current = null;
  };
  return (
    <div
      className={styles.edge}
      data-own=""
      role="slider"
      tabIndex={0}
      aria-label={says.pull}
      title={says.pull}
      aria-valuemin={1}
      aria-valuemax={count}
      aria-valuenow={now}
      aria-valuetext={says.spans(now, count)}
      onPointerDown={(event) => {
        const tracks = tracksOf(desk, thing);
        if (!tracks) return;
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        held.current = { tracks, of: newId('item'), from: now };
      }}
      onPointerMove={(event) => {
        const one = held.current;
        if (one) to(nearest(one.tracks, event.clientX), one.of);
      }}
      onPointerUp={end}
      onPointerCancel={() => {
        const one = held.current;
        if (one) to(one.from, one.of);
        end();
      }}
      onKeyDown={(event) => {
        const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
        if (!by || event.altKey) return;
        event.preventDefault();
        event.stopPropagation();
        to(Math.min(count, Math.max(1, now + by)));
      }}
    />
  );
}
