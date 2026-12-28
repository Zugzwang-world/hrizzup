'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';
import { front } from '@/content/words/front.ts';
import styles from './wall.module.css';

/** A gift on the front: closed, with a name on it. A tap opens it, and there is the page. */
export function Gift({
  name,
  from,
  ink,
  closed,
  page,
  whose,
}: {
  name: string;
  from: string;
  /** The colour of the page's words, for the fold and the button. */
  ink: string;
  closed: ReactNode;
  page: ReactNode;
  whose: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const inside = useRef<HTMLDivElement>(null);
  // The button goes with the cover: whoever pressed it stands on the page that was under it, and hears its name.
  useEffect(() => {
    if (open) inside.current?.querySelector('a')?.focus({ preventScroll: true });
  }, [open]);
  return (
    <article className={styles.gift} data-open={open || undefined}>
      <div className={styles.inside} ref={inside}>
        {page}
      </div>
      <div className={styles.cover} style={{ color: ink }}>
        <div inert aria-hidden="true">
          {closed}
        </div>
        <svg
          className={styles.flap}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 0 50 100 100 0" />
        </svg>
        <button
          type="button"
          className={styles.openIt}
          onClick={() => setOpen(true)}
          aria-label={`${front.others.to(name)}, ${front.others.from(from)}. ${front.others.open}`}
        >
          {front.others.open}
        </button>
      </div>
      <div className={styles.giftWhose}>{whose}</div>
    </article>
  );
}
