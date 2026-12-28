'use client';

import { type Json, type Landing, newId, type Thing } from '@hrizzup/page';
import { useEffect, useRef, useState } from 'react';
import { curve, PEN } from '@/components/sheet/ink.ts';
import { Button, IconButton } from '@/components/ui/button.tsx';
import { Icon } from '@/components/ui/icons.tsx';
import { says } from '@/content/words/studio.ts';
import { make } from './acts.ts';
import { putNew } from './add.tsx';
import { useDesk } from './desk.ts';
import styles from './draw.module.css';

/** One stroke as it is kept: which pen, which of the page's five colours, and its points on a sheet 1000 wide. */
type Stroke = { id: string; pen: keyof typeof PEN; colour: number; path: string };
const PENS = Object.keys(PEN) as (keyof typeof PEN)[];
const MOST = 400;
const LONGEST = 5800;

const strokesOf = (thing: Thing | undefined): Stroke[] => {
  const lines = (thing?.fill as { lines?: Json } | undefined)?.lines;
  return Array.isArray(lines) ? (lines as unknown as Stroke[]) : [];
};

/** A sheet over the whole screen, on the page's own ground, to draw on with a finger, a pen or a mouse. */
export function Draw({ thing, at }: { thing?: Thing | undefined; at?: Landing | undefined }) {
  const desk = useDesk();
  const { page, setOpen, step } = desk;
  const [strokes, setStrokes] = useState<Stroke[]>(() => strokesOf(thing));
  const [pen, setPen] = useState<keyof typeof PEN>('brush');
  const [colour, setColour] = useState(2);
  const box = useRef<HTMLDivElement>(null);
  const line = useRef<SVGPathElement>(null);
  const now = useRef<number[] | null>(null);
  const [tall, setTall] = useState(1000);
  const { colours } = page.look;

  useEffect(() => {
    const node = box.current;
    if (!node) return;
    const lay = () =>
      setTall(Math.round((node.clientHeight / Math.max(node.clientWidth, 1)) * 1000));
    lay();
    const watch = new ResizeObserver(lay);
    watch.observe(node);
    // A finger on this sheet draws; it never scrolls or grows what lies behind.
    const still = (event: TouchEvent) => event.preventDefault();
    node.addEventListener('touchmove', still, { passive: false });
    return () => {
      watch.disconnect();
      node.removeEventListener('touchmove', still);
    };
  }, []);

  const point = (event: PointerEvent | React.PointerEvent): [number, number] => {
    const rect = (box.current as HTMLDivElement).getBoundingClientRect();
    const by = 1000 / rect.width;
    return [
      Math.round(Math.min(Math.max((event.clientX - rect.left) * by, 0), 1000)),
      Math.round(Math.min(Math.max((event.clientY - rect.top) * by, 0), tall)),
    ];
  };
  const more = (event: React.PointerEvent) => {
    const points = now.current;
    if (!points) return;
    // Between two pictures a finger leaves more than one point: a quick curve stays round.
    const all = event.nativeEvent.getCoalescedEvents?.() ?? [];
    for (const one of all.length > 0 ? all : [event.nativeEvent]) {
      const [x, y] = point(one);
      const [lx, ly] = [points.at(-2) ?? x, points.at(-1) ?? y];
      if (Math.hypot(x - lx, y - ly) >= 5) points.push(x, y);
    }
    line.current?.setAttribute('d', curve(points.join(' ')));
  };
  const lift = () => {
    const points = now.current;
    now.current = null;
    line.current?.setAttribute('d', '');
    if (!points) return;
    let path = points.join(' ');
    // A very long line is kept with every second point, again and again until it fits.
    let kept = points;
    while (path.length > LONGEST) {
      kept = kept.filter((_, index) => Math.floor(index / 2) % 2 === 0);
      path = kept.join(' ');
    }
    setStrokes((before) =>
      before.length >= MOST ? before : [...before, { id: newId('item'), pen, colour, path }],
    );
  };

  const done = () => {
    setOpen(null);
    if (strokes.length === 0) return;
    const { lines, high } = trim(strokes);
    const fill = { lines, tall: high } as unknown as Json;
    if (thing) {
      step({
        ops: [
          { do: 'set', at: `things/${thing.id}/fill/lines`, to: lines as unknown as Json },
          { do: 'set', at: `things/${thing.id}/fill/tall`, to: high },
        ],
        says: 'Changed the drawing',
      });
    } else if (at) putNew(desk, make('own/ink', fill), at);
  };

  return (
    <div className={styles.draw} data-own="">
      <header>
        <IconButton
          label={says.undo}
          icon={<Icon name="undo" />}
          disabled={strokes.length === 0}
          onClick={() => setStrokes((before) => before.slice(0, -1))}
        />
        <Button kind="quiet" onClick={() => setOpen(null)}>
          {says.draw.away}
        </Button>
        <Button kind="main" onClick={done}>
          {says.draw.done}
        </Button>
      </header>
      <div
        ref={box}
        className={styles.sheet}
        style={{ backgroundColor: colours[0] }}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          now.current = point(event);
        }}
        onPointerMove={more}
        onPointerUp={lift}
        onPointerCancel={lift}
      >
        <svg viewBox={`0 0 1000 ${tall}`} role="img" aria-label={says.draw.sheet}>
          {strokes.map((one) => (
            <path
              key={one.id}
              d={curve(one.path)}
              stroke={colours[one.colour]}
              strokeWidth={PEN[one.pen]}
            />
          ))}
          <path ref={line} stroke={colours[colour]} strokeWidth={PEN[pen]} />
        </svg>
        {strokes.length === 0 && (
          <p style={{ color: colours[2] }} aria-hidden="true">
            {says.draw.sheet}
          </p>
        )}
      </div>
      <footer>
        <fieldset>
          <legend>{says.draw.pens}</legend>
          {PENS.map((one) => (
            <button
              key={one}
              type="button"
              aria-pressed={pen === one}
              aria-label={says.draw.pen[one]}
              title={says.draw.pen[one]}
              onClick={() => setPen(one)}
            >
              <i style={{ height: { fine: 2, brush: 6, marker: 12 }[one] }} />
            </button>
          ))}
        </fieldset>
        <fieldset>
          <legend>{says.look.colours}</legend>
          {colours.map((one, index) => (
            <button
              // biome-ignore lint/suspicious/noArrayIndexKey: always the same five, in their order
              key={index}
              type="button"
              data-colour=""
              aria-pressed={colour === index}
              aria-label={says.look.five[index]}
              onClick={() => setColour(index)}
            >
              <i style={{ backgroundColor: one }} />
            </button>
          ))}
        </fieldset>
      </footer>
    </div>
  );
}

/** Without the empty sheet above and below, so that a drawing takes the room it needs. */
export function trim(strokes: readonly Stroke[]): { lines: Stroke[]; high: number } {
  let [top, bottom] = [Number.POSITIVE_INFINITY, 0];
  for (const stroke of strokes) {
    const numbers = stroke.path.split(' ');
    for (let at = 1; at < numbers.length; at += 2) {
      const y = Number(numbers[at]);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  const up = Math.max(top - 24, 0);
  const lines = strokes.map((stroke) => ({
    ...stroke,
    path: stroke.path
      .split(' ')
      .map((value, at) => (at % 2 === 1 ? String(Number(value) - up) : value))
      .join(' '),
  }));
  return { lines, high: Math.max(Math.ceil(bottom - up + 24), 50) };
}
