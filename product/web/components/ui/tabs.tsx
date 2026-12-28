'use client';

import { useId, useRef, useState } from 'react';
import styles from './ui.module.css';

/** Two to five views of one thing, one at a time. Arrow keys go from one to the next. */
export type TabItem = { id: string; says: string; body?: React.ReactNode };

export function Tabs({
  label,
  items,
  value,
  onChange,
  className,
}: {
  label: string;
  items: readonly TabItem[];
  value?: string;
  onChange?: (id: string) => void;
  className?: string;
}) {
  const base = useId();
  const row = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState(items[0]?.id ?? '');
  const now = value ?? (items.some((item) => item.id === own) ? own : (items[0]?.id ?? ''));
  const body = items.find((item) => item.id === now)?.body;

  const go = (id: string) => {
    setOwn(id);
    onChange?.(id);
  };

  return (
    <div className={className}>
      <div
        ref={row}
        role="tablist"
        aria-label={label}
        className={styles.tabs}
        onKeyDown={(event) => {
          const at = items.findIndex((item) => item.id === now);
          const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
          const to =
            event.key === 'Home'
              ? 0
              : event.key === 'End'
                ? items.length - 1
                : step === undefined
                  ? -1
                  : (at + step + items.length) % items.length;
          const next = items[to];
          if (!next) return;
          event.preventDefault();
          go(next.id);
          row.current?.querySelectorAll<HTMLElement>('[role="tab"]')[to]?.focus();
        }}
      >
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`${base}-${item.id}`}
            aria-selected={item.id === now}
            aria-controls={item.body === undefined ? undefined : `${base}-body`}
            tabIndex={item.id === now ? 0 : -1}
            onClick={() => go(item.id)}
          >
            {item.says}
          </button>
        ))}
      </div>
      {body !== undefined && (
        <div
          role="tabpanel"
          id={`${base}-body`}
          aria-labelledby={`${base}-${now}`}
          className={styles.tabBody}
        >
          {body}
        </div>
      )}
    </div>
  );
}
