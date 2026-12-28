'use client';

import type { ElementRecord, Page } from '@hrizzup/page';
import { stillAt } from '@hrizzup/shelf';
import { type CSSProperties, useState } from 'react';
import { preload } from 'react-dom';
import { Frame } from '@/components/frame/index.ts';
import css from './market.module.css';
import type { Filled } from './mine.ts';
import { useWhenHere } from './when-here.ts';

const ID = 't_shown';
/** The element's shape, with what stands in for a side nobody has measured. */
const shapeOf = ({ size }: ElementRecord) => ({
  turn: size?.turn ?? 640,
  narrow: size?.narrow ?? 0.6,
  wide: size?.wide ?? 1.778,
  /** Longer than any window: it is as wide as it can be. */
  long: size?.page === true,
});

/**
 * In which windows it stands in its broad shape: the same rule as `.alive` in the styles, said of the window, so that the photograph
 * which shows is asked for first, and the other one not at all. From 900 pixels on, the words stand beside it and take a third.
 */
function broadIn({ turn, wide, long }: ReturnType<typeof shapeOf>): string {
  const tall = long ? 0 : Math.ceil(turn / wide / 0.82);
  const beside = Math.ceil(turn * 1.5) + 48 + 2 * 32;
  return `((min-height: ${tall}px) and (((min-width: ${turn}px) and (max-width: 899.98px)) or (min-width: ${Math.max(beside, 900)}px)))`;
}

/**
 * The thing itself, running, as large as the window lets it: its photograph first, then it wakes. Whoever has a page of their own sees
 * it with their own words and colours; `page` is what it stands on until then.
 */
export function Alive({ record, page }: { record: ElementRecord; page: Page }) {
  const [mine, setMine] = useState<Filled | null>(null);
  const ask = useWhenHere(() => {
    import('./mine.ts')
      .then(({ filled }) => filled(record, ID))
      .then(setMine)
      // It stands there with the words it begins with, which is what a stranger sees too.
      .catch(() => undefined);
  });

  const shape = shapeOf(record);
  const broad = broadIn(shape);
  const early = { as: 'image', fetchPriority: 'high' } as const;
  const stills = [stillAt(record, 0), stillAt(record, shape.turn)] as const;
  if (stills[0] && stills[0] === stills[1]) preload(stills[0], early);
  else {
    if (stills[0]) preload(stills[0], { ...early, media: `not ${broad}` });
    if (stills[1]) preload(stills[1], { ...early, media: broad });
  }

  const thing = { id: ID, band: '', is: record.key, ver: record.version, fill: {}, look: {} };
  return (
    <div
      className={css.alive}
      style={
        {
          '--turn': `${shape.turn}px`,
          '--narrow': shape.long ? 9 : shape.narrow,
          '--wide': shape.long ? 9 : shape.wide,
        } as CSSProperties
      }
    >
      <Frame example record={record} onReady={ask} {...(mine ?? { page, thing })} />
    </div>
  );
}
