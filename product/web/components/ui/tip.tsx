'use client';

import { useEffect, useState } from 'react';
import { Button } from './button.tsx';
import { forgetTip, knowsTip, TIPS } from './tips.ts';
import styles from './ui.module.css';

/** One line of help, shown until it is understood and then never again on this phone. */
export function Tip({ id, children }: { id: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setOpen(!knowsTip(id));
    const gone = (event: Event) => {
      if (event instanceof CustomEvent && event.detail === id) setOpen(false);
    };
    window.addEventListener(TIPS, gone);
    return () => window.removeEventListener(TIPS, gone);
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
