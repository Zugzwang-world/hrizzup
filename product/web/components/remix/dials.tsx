'use client';

import {
  type DialName,
  dialSays,
  dials,
  dialsOf,
  MIDDLE,
  type Move,
  type Page,
} from '@hrizzup/remix';
import { useRef, useState } from 'react';
import { Slider } from '@/components/ui/slider.tsx';
import { words } from '@/content/words/remix.ts';
import styles from './look.module.css';

/** What the studio gives a part that changes the page: one step to keep, and a look at one before it is kept. */
export type Acts = {
  step: (move: Move) => void;
  /** Shows the page as it would be; nothing is kept. `null` shows it as it is. */
  show?: ((move: Move | null) => void) | undefined;
};

/** Close to the middle is the middle, so that a thumb finds back to it. */
const snapped = (n: number) => (Math.abs(n - MIDDLE) <= 3 ? MIDDLE : n);

/**
 * One slider for each dial that does something here, for the whole page or for one thing (`on`). The page turns with the thumb;
 * letting go keeps it, as one step.
 */
export function Dials({ page, on, step, show }: Acts & { page: Page; on?: string | undefined }) {
  const kept = on ? page.things.find((one) => one.id === on)?.tone : page.look.dials;
  return (
    <div className={styles.dials}>
      {dialsOf(page, on).map((dial) => (
        <Dial
          key={`${on ?? ''} ${dial}`}
          dial={dial}
          kept={kept?.[dial] ?? MIDDLE}
          turn={(n) => dials(page, { [dial]: n }, on)}
          step={step}
          show={show}
        />
      ))}
      <p>{words.dials.middle}</p>
    </div>
  );
}

function Dial({
  dial,
  kept,
  turn,
  step,
  show,
}: Acts & { dial: DialName; kept: number; turn: (n: number) => Move }) {
  const { label, low, high } = words.dials[dial];
  const [held, setHeld] = useState<number | null>(null);
  const frame = useRef(0);
  const now = held ?? kept;
  return (
    <div
      className={styles.dial}
      style={
        {
          '--from': `${Math.min(now, MIDDLE)}%`,
          '--to': `${Math.max(now, MIDDLE)}%`,
        } as React.CSSProperties
      }
    >
      <Slider
        label={label}
        low={low}
        high={high}
        value={now}
        says={(n) => words.dials.at(n, low, high)}
        onChange={(n) => {
          const to = snapped(n);
          setHeld(to);
          cancelAnimationFrame(frame.current);
          frame.current = requestAnimationFrame(() => show?.(turn(to)));
        }}
        onDone={(n) => {
          const to = snapped(n);
          cancelAnimationFrame(frame.current);
          setHeld(null);
          show?.(null);
          if (to !== kept) step({ ...turn(to), says: `Made it ${dialSays(dial, kept, to)}` });
        }}
      />
      {now === MIDDLE ? null : (
        <button type="button" onClick={() => step(turn(MIDDLE))}>
          {words.dials.back}
          <span className="sr-only">: {label}</span>
        </button>
      )}
    </div>
  );
}
