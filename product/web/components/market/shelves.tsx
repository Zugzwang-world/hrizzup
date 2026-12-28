'use client';

import { useSearchParams } from 'next/navigation';
import { type ReactNode, Suspense, useLayoutEffect, useMemo, useState } from 'react';
import { lists, market, phrase } from '@/content/words/market.ts';
import styles from './market.module.css';
import { Sentence } from './sentence.tsx';
import { Wall } from './wall.tsx';
import {
  isWish,
  matching,
  nearly,
  PARTS,
  type Part,
  type Ware,
  type Wish,
  wordsThere,
} from './ware.ts';

/** What the address asks for, as far as the shelves know the words. */
function readWish(asked: URLSearchParams): Wish {
  const wish: Wish = {};
  for (const part of PARTS) {
    const word = asked.get(part);
    if (word && lists[part].includes(word)) wish[part] = word;
  }
  return wish;
}

function addressOf(wish: Wish): string {
  const asks = new URLSearchParams(
    PARTS.flatMap((part) => (wish[part] ? [[part, wish[part]]] : [])),
  );
  return asks.size > 0 ? `?${asks}` : window.location.pathname;
}

type Props = {
  wares: readonly Ware[];
  /** What stands there as long as nothing is chosen. */
  children?: ReactNode;
};

/**
 * The marketplace: a sentence that says what you look for, and the things that are it. As long as nothing is chosen, the shelves
 * stand there as they were put (`children`). What is chosen stands in the address, so Back works and a shelf can be sent to a friend.
 */
export function Shelves(props: Props) {
  const [asked, setAsked] = useState('');
  const wish = useMemo(() => readWish(new URLSearchParams(asked)), [asked]);
  const change = (next: Wish) => window.history.pushState(null, '', addressOf(next));
  return (
    <>
      <Shown {...props} wish={wish} onChange={change} />
      <Suspense>
        <Address onAsk={setAsked} />
      </Suspense>
    </>
  );
}

/**
 * Listens to the address. It stands beside the shelves and not round them: the server doesn't know what the address asks, so
 * whatever reads it is drawn anew in the browser, and that would be every picture on the page.
 */
function Address({ onAsk }: { onAsk: (asked: string) => void }) {
  const asked = useSearchParams().toString();
  useLayoutEffect(() => onAsk(asked), [asked, onAsk]);
  return null;
}

/** The sentence, and under it what it found. */
export function Shown({
  wares,
  wish,
  onChange: change,
  small = false,
  onPick,
  children,
}: Props & {
  wish: Wish;
  onChange: (wish: Wish) => void;
  small?: boolean;
  onPick?: (ware: Ware) => void;
}) {
  // Only words that still lead somewhere, whatever else is chosen.
  const choices = useMemo(
    () =>
      Object.fromEntries(
        PARTS.map((part) => {
          const { [part]: _, ...others } = wish;
          return [part, wordsThere(matching(wares, others), part, lists[part])];
        }),
      ) as Record<Part, string[]>,
    [wares, wish],
  );

  const found = isWish(wish) ? matching(wares, wish) : wares;
  const close = found.length === 0 ? nearly(wares, wish) : [];
  const picks = onPick ? { onPick } : {};
  const chosen = PARTS.flatMap((part) => (wish[part] ? [phrase(part, wish[part])] : [])).join(', ');
  return (
    <>
      <Sentence wish={wish} choices={choices} onChange={change} small={small} />
      {!isWish(wish) && children ? (
        children
      ) : (
        <div className={styles.found}>
          <div role="status">
            {found.length > 0 && chosen && <p className={styles.heard}>{market.fits(chosen)}</p>}
            {found.length === 0 && (
              <p className={styles.none}>
                {market.none} {close.length > 0 && market.nearly}
              </p>
            )}
          </div>
          <Wall wares={found.length > 0 ? found : close} first {...picks} />
        </div>
      )}
    </>
  );
}
