'use client';

import styles from './ui.module.css';

/**
 * A few answers to tap: one of them (`many` left out) or some. Real radio buttons and checkboxes underneath, so the arrow keys and a
 * plain form work. `picture` puts a picture over the words, for questions that are answered by looking.
 */
export type PickItem = { id: string; says: string; note?: string; picture?: React.ReactNode };

export function Pick({
  label,
  hideLabel = false,
  name,
  items,
  value,
  onChange,
  onGo,
  many = false,
  most,
  big = false,
  halves = false,
  shape = 'square',
  className,
}: {
  label: string;
  hideLabel?: boolean;
  name: string;
  items: readonly PickItem[];
  value: readonly string[];
  onChange?: (value: string[]) => void;
  /** The answer is also the way on: each one is a button, and a tap (or Enter) chooses it and goes. Only with one answer. */
  onGo?: (id: string) => void;
  many?: boolean;
  /** With `many`: how many at most. Once that many are chosen, the others wait until one is taken back. */
  most?: number;
  big?: boolean;
  /** Two answers, each half of the screen: this or that. */
  halves?: boolean;
  /** How the pictures are cut: `wide` for something written, `small` when there are many. */
  shape?: 'square' | 'wide' | 'small';
  className?: string;
}) {
  const full = many && most !== undefined && value.length >= most;
  const pictures = items.some((item) => item.picture);
  return (
    <fieldset
      className={[styles.pick, className].filter(Boolean).join(' ')}
      aria-label={hideLabel ? label : undefined}
    >
      {!hideLabel && <legend>{label}</legend>}
      <div
        className={[
          styles.picks,
          pictures && styles.pictures,
          pictures && shape !== 'square' && styles[shape],
          big && styles.bigPicks,
          halves && styles.halves,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {items.map((item) => {
          const inside = (
            <>
              {/* the words beside it say what it is */}
              {item.picture && (
                <span className={styles.choicePicture} aria-hidden="true">
                  {item.picture}
                </span>
              )}
              <span className={styles.choiceSays}>
                {item.says}
                {item.note && <small>{item.note}</small>}
              </span>
            </>
          );
          return onGo ? (
            <button
              key={item.id}
              type="button"
              className={styles.choice}
              aria-pressed={value.includes(item.id)}
              onClick={() => onGo(item.id)}
            >
              {inside}
            </button>
          ) : (
            <label key={item.id} className={styles.choice}>
              <input
                type={many ? 'checkbox' : 'radio'}
                name={name}
                value={item.id}
                checked={value.includes(item.id)}
                disabled={full && !value.includes(item.id)}
                onChange={(event) => {
                  if (!many) onChange?.([item.id]);
                  else if (event.target.checked) onChange?.([...value, item.id]);
                  else onChange?.(value.filter((one) => one !== item.id));
                }}
              />
              {inside}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
