'use client';

import { useId, useState } from 'react';
import styles from './ui.module.css';

/**
 * Several lines to fill in. It grows with what is written. How many letters are left shows only once four fifths are used: before
 * that it would only hurry somebody.
 */
export function TextArea({
  label,
  help,
  wrong,
  most,
  big = false,
  className,
  id,
  value,
  defaultValue,
  onChange,
  ...area
}: {
  label: string;
  help?: React.ReactNode;
  wrong?: React.ReactNode;
  /** The most letters it takes. */
  most?: number;
  big?: boolean;
  className?: string;
  value?: string;
  defaultValue?: string;
} & Omit<
  React.ComponentPropsWithRef<'textarea'>,
  'className' | 'value' | 'defaultValue' | 'maxLength'
>) {
  const made = useId();
  const at = id ?? made;
  const [own, setOwn] = useState(defaultValue ?? '');
  const used = (value ?? own).length;
  const left = most !== undefined && used >= most * 0.8 ? most - used : null;
  const under = wrong ?? help;
  return (
    <div className={[styles.field, big && styles.big, className].filter(Boolean).join(' ')}>
      <label htmlFor={at} className={styles.question}>
        {label}
      </label>
      <textarea
        rows={3}
        {...area}
        id={at}
        {...(value === undefined ? { defaultValue } : { value })}
        maxLength={most}
        onChange={(event) => {
          setOwn(event.target.value);
          onChange?.(event);
        }}
        aria-invalid={wrong ? true : undefined}
        aria-describedby={under ? `${at}-under` : undefined}
      />
      {(under || left !== null) && (
        <p className={styles.under}>
          <span id={`${at}-under`} className={wrong ? styles.wrong : styles.help}>
            {under}
          </span>
          {left !== null && (
            <span className={styles.help} role="status">
              {left === 1 ? '1 letter left' : `${left} letters left`}
            </span>
          )}
        </p>
      )}
    </div>
  );
}
