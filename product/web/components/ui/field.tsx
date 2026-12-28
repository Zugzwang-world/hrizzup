import { useId } from 'react';
import styles from './ui.module.css';

/**
 * One line to fill in: its question on top, what helps under it, what is wrong in place of the help. `Field` works in a form on the
 * server as it is, and under a `'use client'` parent with `value` and `onChange`.
 */
export function Field({
  label,
  hideLabel = false,
  help,
  wrong,
  big = false,
  before,
  className,
  id,
  ...input
}: {
  label: string;
  /** The question stands above already, as the screen's heading. */
  hideLabel?: boolean;
  help?: React.ReactNode;
  wrong?: React.ReactNode;
  /** The one question of a screen. */
  big?: boolean;
  /** Fixed words in front of what is typed, such as an address. */
  before?: string;
  className?: string;
} & Omit<React.ComponentPropsWithRef<'input'>, 'className'>) {
  const made = useId();
  const at = id ?? made;
  const under = wrong || help;
  return (
    <div className={[styles.field, big && styles.big, className].filter(Boolean).join(' ')}>
      {!hideLabel && (
        <label htmlFor={at} className={styles.question}>
          {label}
        </label>
      )}
      <span className={styles.line}>
        {before && <span className={styles.before}>{before}</span>}
        <input
          autoComplete="off"
          {...input}
          id={at}
          aria-label={hideLabel ? label : undefined}
          aria-invalid={wrong ? true : undefined}
          aria-describedby={under ? `${at}-under` : undefined}
        />
      </span>
      {under && (
        <p
          id={`${at}-under`}
          className={wrong ? styles.wrong : styles.help}
          role={wrong ? 'alert' : undefined}
        >
          {under}
        </p>
      )}
    </div>
  );
}
