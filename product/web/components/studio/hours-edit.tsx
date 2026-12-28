'use client';

import { useId } from 'react';
import { fieldWords } from '@/content/words/studio-fields.ts';
import styles from './facts.module.css';
import { type Hours, isEmpty, setTime, seven, toggleDay, twice, zoneHere } from './hours.ts';

const words = fieldWords.facts;
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** A week of opening hours: a day is opened with a tap and takes the hours of the day before it. */
export function HoursEdit({
  value,
  change,
}: {
  value: Hours | undefined;
  /** Undefined once no day is open. */
  change: (to: Hours | undefined) => void;
}) {
  const id = useId();
  const week = seven(value?.week);
  const put = (next: Hours['week']) =>
    change(isEmpty(next) && !value?.note ? undefined : { zone: zoneHere(), ...value, week: next });
  return (
    <fieldset className={styles.hours}>
      <legend>{words.hours}</legend>
      <ul>
        {week.map((spans, day) => {
          const name = DAYS[day] as string;
          return (
            <li key={name}>
              <label htmlFor={`${id}-${day}`}>
                <input
                  id={`${id}-${day}`}
                  type="checkbox"
                  checked={spans.length > 0}
                  onChange={() => put(toggleDay(week, day))}
                />
                <span>{name}</span>
              </label>
              {spans.length > 0 && (
                <div>
                  {spans.map(([from, to], at) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: at most two, always in this order
                    <span key={at}>
                      <input
                        type="time"
                        aria-label={words.from(name)}
                        value={from}
                        onChange={(event) => put(setTime(week, day, at, 0, event.target.value))}
                      />
                      <i aria-hidden="true">to</i>
                      <input
                        type="time"
                        aria-label={words.until(name)}
                        value={to}
                        onChange={(event) => put(setTime(week, day, at, 1, event.target.value))}
                      />
                    </span>
                  ))}
                  <button type="button" onClick={() => put(twice(week, day))}>
                    {spans.length > 1 ? words.once : words.again}
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}
