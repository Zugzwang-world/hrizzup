'use client';

import { useEffect, useState } from 'react';
import { Button } from './button.tsx';
import styles from './ui.module.css';

const KEY = 'hz-tips';

function seen(): string[] {
  try {
    const kept: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(kept) ? kept.filter((one) => typeof one === 'string') : [];
  } catch {
    return [];
  }
}

/** Marks a tip as understood, for instance because somebody has just done what it says. */
export function forgetTip(id: string): void {
  try {
    localStorage.setItem(KEY, JSON.stringify([...new Set([...seen(), id])]));
  } catch {
    // A browser that keeps nothing shows the tip again next time.
  }
  window.dispatchEvent(new CustomEvent(KEY, { detail: id }));
}

/** One line of help, shown until it is understood and then never again on this phone. */
export function Tip({ id, children }: { id: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setOpen(!seen().includes(id));
    const gone = (event: Event) => {
      if (event instanceof CustomEvent && event.detail === id) setOpen(false);
    };
    window.addEventListener(KEY, gone);
    return () => window.removeEventListener(KEY, gone);
  }, [id]);
  if (!open) return null;
  return (
    <aside className={styles.tip}>
      <p>{children}</p>
      <Button kind="quiet" onClick={() => forgetTip(id)}>
        Got it
      </Button>
    </aside>
  );
}
