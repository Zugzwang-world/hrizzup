'use client';

import { useState } from 'react';
import { market } from '@/content/words/market.ts';
import styles from './market.module.css';
import { Wall } from './wall.tsx';
import type { Ware } from './ware.ts';
import { useWhenHere } from './when-here.ts';

/** How many stand on it, as on every shelf. */
const SHELF = 5;

/** A shelf for whoever has a page of their own: what goes with it. For everybody else it isn't there. */
export function ForYours() {
  const [found, setFound] = useState<{ name: string; wares: readonly Ware[] } | null>(null);
  useWhenHere(() => {
    const look = async () => {
      const mine = await import('./mine.ts').then(({ myPage }) => myPage());
      if (!mine) return setFound(null);
      const { waresFor } = await import('./wares-for.ts');
      setFound({ name: mine.page.name, wares: (await waresFor(mine.page)).slice(0, SHELF) });
    };
    // The other shelves are there all the same.
    look().catch(() => undefined);
  });
  if (!found) return null;
  return (
    <section className={styles.shelf} aria-labelledby="shelf-yours">
      <header>
        <h2 id="shelf-yours">{market.forYours}</h2>
        <p className={styles.does}>{market.forYoursSays(found.name)}</p>
      </header>
      <Wall wares={found.wares} />
    </section>
  );
}
