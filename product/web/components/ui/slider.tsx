'use client';

import { useEffect, useId, useRef, useState } from 'react';
import styles from './ui.module.css';

/** One thumb between two words. 48 px high to the finger, moved by the arrow keys too, and it says where it stands. */
export function Slider({
  label,
  hideLabel = false,
  low,
  high,
  min = 0,
  max = 100,
  step = 1,
  value,
  defaultValue,
  onChange,
  onDone,
  says,
  className,
}: {
  label: string;
  /** The question stands above already, as the screen's heading. */
  hideLabel?: boolean;
  /** The words at its two ends: "Quiet", "Loud". */
  low: string;
  high: string;
  min?: number;
  max?: number;
  step?: number;
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  /** Once, when it has been moved and let go, by finger, key or a screen reader: the moment to keep it. */
  onDone?: (value: number) => void;
  /** Where it stands, in words. */
  says?: (value: number) => string;
  className?: string;
}) {
  const id = useId();
  const [own, setOwn] = useState(defaultValue ?? value ?? min);
  const now = value ?? own;
  const part = max === min ? 0 : ((now - min) / (max - min)) * 100;

  // React's `onChange` runs at every step. The browser's own `change` comes once, when the thumb has been let go.
  const input = useRef<HTMLInputElement>(null);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });
  useEffect(() => {
    const thumb = input.current;
    const kept = () => thumb && done.current?.(Number(thumb.value));
    thumb?.addEventListener('change', kept);
    return () => thumb?.removeEventListener('change', kept);
  }, []);

  return (
    <div className={[styles.slider, className].filter(Boolean).join(' ')}>
      {!hideLabel && (
        <label htmlFor={id} className={styles.question}>
          {label}
        </label>
      )}
      <input
        ref={input}
        id={id}
        aria-label={hideLabel ? label : undefined}
        type="range"
        min={min}
        max={max}
        step={step}
        value={now}
        aria-valuetext={says ? says(now) : `${Math.round(part)} from ${low} to ${high}`}
        style={{ '--part': `${part}%` } as React.CSSProperties}
        onChange={(event) => {
          const next = Number(event.target.value);
          setOwn(next);
          onChange?.(next);
        }}
      />
      <span aria-hidden="true">{low}</span>
      <span aria-hidden="true">{high}</span>
    </div>
  );
}
