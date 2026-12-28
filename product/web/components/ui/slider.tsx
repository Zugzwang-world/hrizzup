'use client';

import { useId, useState } from 'react';
import styles from './ui.module.css';

/** One thumb between two words. 48 px high to the finger, moved by the arrow keys too, and it says where it stands. */
export function Slider({
  label,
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
  /** The words at its two ends: "Quiet", "Loud". */
  low: string;
  high: string;
  min?: number;
  max?: number;
  step?: number;
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  /** Once, when the finger lets go or a key comes up: the moment to keep it. */
  onDone?: (value: number) => void;
  /** Where it stands, in words. */
  says?: (value: number) => string;
  className?: string;
}) {
  const id = useId();
  const [own, setOwn] = useState(defaultValue ?? value ?? min);
  const now = value ?? own;
  const part = max === min ? 0 : ((now - min) / (max - min)) * 100;
  const done = () => onDone?.(now);
  return (
    <div className={[styles.slider, className].filter(Boolean).join(' ')}>
      <label htmlFor={id} className={styles.question}>
        {label}
      </label>
      <input
        id={id}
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
        onPointerUp={done}
        onKeyUp={done}
      />
      <span aria-hidden="true">{low}</span>
      <span aria-hidden="true">{high}</span>
    </div>
  );
}
