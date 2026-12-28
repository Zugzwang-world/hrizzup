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
import { useEffect, useRef, useState } from 'react';
import { Slider } from '@/components/ui/slider.tsx';
import { words } from '@/content/words/remix.ts';
import styles from './look.module.css';

/** What the studio gives a part that changes the page: one step to keep, and a look at one before it is kept. */
export type Acts = {
  /** With `idea: false` it is the person's own doing, whoever showed the way to it: a sentence they wrote themselves. */
  step: (move: Move, how?: { idea?: boolean }) => void;
  /** Shows the page as it would be; nothing is kept. `null` shows it as it is. */
  show?: ((move: Move | null) => void) | undefined;
};

/** Close to the middle is the middle, so that a thumb finds back to it. Keys count every single one. */
const snapped = (n: number) => (Math.abs(n - MIDDLE) <= 3 ? MIDDLE : n);

/**
 * One slider for each dial that does something here, for the whole page or for one thing (`on`). The page turns with the thumb;
 * letting go keeps it, as one step.
 */
export function Dials({ page, on, step, show }: Acts & { page: Page; on?: string | undefined }) {
  const kept = on ? page.things.find((one) => one.id === on)?.tone : page.look.dials;
  const all = dialsOf(page, on);
  if (!all.length) return null;
  return (
    <div className={styles.dials}>
      {all.map((dial) => (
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

type DialProps = Acts & { dial: DialName; kept: number; turn: (n: number) => Move };

function Dial(props: DialProps) {
  const { dial, kept } = props;
  const { label, low, high } = words.dials[dial];
  const [held, setHeld] = useState<number | null>(null);
  const now = held ?? kept;
  const live = useRef({ ...props, held: null as number | null });
  Object.assign(live.current, props);
  const box = useRef<HTMLDivElement>(null);
  /** What moves it. A screen reader is neither: it sets a value, and that is kept at once. */
  const by = useRef<'finger' | 'keys' | null>(null);
  const frame = useRef(0);

  const keep = useRef(() => {
    const { held: to, kept: was, dial: which, turn, step, show } = live.current;
    by.current = null;
    if (to === null) return;
    cancelAnimationFrame(frame.current);
    live.current.held = null;
    setHeld(null);
    show?.(null);
    const move = turn(to);
    if (move.ops.length) step({ ...move, says: `Made it ${dialSays(which, was, to)}` });
  }).current;

  useEffect(() => {
    const slider = box.current;
    if (!slider) return;
    // The browser's own `change` comes after the finger has gone up, and not at all where it ends where it began.
    const up = () => setTimeout(keep);
    const down = () => {
      by.current = 'finger';
    };
    const key = () => {
      by.current = 'keys';
    };
    const heard = [
      ['pointerdown', down],
      ['pointerup', up],
      ['pointercancel', up],
      ['keydown', key],
      ['keyup', keep],
      ['focusout', keep],
    ] as const;
    for (const [name, does] of heard) slider.addEventListener(name, does);
    return () => {
      for (const [name, does] of heard) slider.removeEventListener(name, does);
      cancelAnimationFrame(frame.current);
      // The drawer has gone while somebody was turning: nothing stays half shown.
      if (live.current.held !== null) live.current.show?.(null);
    };
  }, [keep]);

  return (
    <div
      ref={box}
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
          const to = by.current === 'finger' ? snapped(n) : n;
          live.current.held = to;
          setHeld(to);
          cancelAnimationFrame(frame.current);
          frame.current = requestAnimationFrame(() => live.current.show?.(live.current.turn(to)));
        }}
        onDone={() => {
          if (by.current !== 'keys') keep();
        }}
      />
      {kept === MIDDLE ? null : (
        <button
          type="button"
          onClick={() => {
            box.current?.querySelector('input')?.focus();
            props.step(props.turn(MIDDLE));
          }}
        >
          {words.dials.back}
          <span className="sr-only">: {label}</span>
        </button>
      )}
    </div>
  );
}
