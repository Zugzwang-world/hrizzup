'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { TextArea } from '@/components/ui/text-area.tsx';
import { ai as says } from '@/content/words/studio-ai.ts';
import styles from './ai.module.css';

/** The most letters of a wish: it travels in an address. */
export const WISH = 600;

/**
 * Five wishes to tap, or one's own words. With `to`, each is a real link into the other app (a phone opens that app from a link, not
 * from a script); without, the wish is handed over here.
 */
export function Wishes({
  act,
  to,
  onWish,
}: {
  act: string;
  to?: (wish: string) => string | undefined;
  onWish: (wish: string) => void;
}) {
  const [own, setOwn] = useState('');
  const wish = own.trim();
  const mine = wish ? to?.(wish) : undefined;
  return (
    <>
      <ul className={styles.wishes}>
        {says.wishes.map((one) => {
          const href = to?.(one.says);
          return (
            <li key={one.id}>
              {href ? (
                <a href={href} target="_blank" rel="noopener" onClick={() => onWish(one.says)}>
                  {one.says}
                </a>
              ) : (
                <button type="button" disabled={Boolean(to)} onClick={() => onWish(one.says)}>
                  {one.says}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <TextArea
        label={says.own}
        placeholder={says.ownHint}
        rows={2}
        most={WISH}
        value={own}
        onChange={(event) => setOwn(event.target.value)}
      />
      {mine ? (
        <Button kind="main" href={mine} target="_blank" rel="noopener" onClick={() => onWish(wish)}>
          {act}
        </Button>
      ) : (
        <Button kind="main" disabled={!wish} onClick={() => onWish(wish)}>
          {act}
        </Button>
      )}
    </>
  );
}
