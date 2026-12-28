import type { Metadata, Route } from 'next';
import Link from 'next/link';
import { ForYours } from '@/components/market/for-yours.tsx';
import styles from '@/components/market/market.module.css';
import { getMarket, getPages } from '@/components/market/market.ts';
import { Pages } from '@/components/market/pages.tsx';
import { Shelves } from '@/components/market/shelves.tsx';
import { Wall } from '@/components/market/wall.tsx';
import { matching } from '@/components/market/ware.ts';
import { Button } from '@/components/ui/button.tsx';
import { market } from '@/content/words/market.ts';
import { offer } from '@/content/words/offer.ts';

export const metadata: Metadata = { title: market.title, description: market.about };

/** How many things stand on the first wall, and on each shelf under it. */
const FIRST = 10;
const SHELF = 5;
const PAGES = 3;

/**
 * The marketplace. First what differs most, so the first look shows how wide it is; then a shelf for each job people come with.
 * An empty shelf isn't there.
 */
export default async function Market() {
  const [wares, pages] = await Promise.all([getMarket(), getPages()]);
  const shown = new Set(wares.slice(0, FIRST));
  const shelves = Object.entries(market.shelves).flatMap(([job, title]) => {
    const all = matching(wares, { job });
    // What nobody has seen yet comes first; a short shelf fills up with what stood further up.
    const fresh = [
      ...all.filter((ware) => !shown.has(ware)),
      ...all.filter((ware) => shown.has(ware)),
    ].slice(0, SHELF);
    for (const ware of fresh) shown.add(ware);
    return fresh.length === SHELF ? [{ job, title, wares: fresh }] : [];
  });
  const whole = pages.length > 0 && (
    <section className={styles.shelf} aria-labelledby="shelf-pages">
      <header>
        <h2 id="shelf-pages">{market.pages.title}</h2>
        <p className={styles.does}>{market.pages.says}</p>
      </header>
      <Pages pages={pages.slice(0, wares.length > 0 ? PAGES : pages.length)} />
    </section>
  );
  const yours = (
    <section className={styles.shelf}>
      <h2>{offer.ask}</h2>
      <p>
        <Button href="/market/give">{offer.start}</Button>
      </p>
    </section>
  );
  if (wares.length === 0) {
    return (
      <main className={styles.market}>
        <header className={styles.ask}>
          <h1 className={styles.sentence}>{market.title}</h1>
          <p>{market.says}</p>
        </header>
        {whole}
        {yours}
      </main>
    );
  }
  return (
    <main className={styles.market}>
      <Shelves wares={wares}>
        <section className={styles.shelf} aria-label={market.title}>
          <Wall wares={wares.slice(0, FIRST)} first />
        </section>
        <ForYours />
        {whole}
        {shelves.map((shelf) => (
          <section key={shelf.job} className={styles.shelf} aria-labelledby={`shelf-${shelf.job}`}>
            <header>
              <h2 id={`shelf-${shelf.job}`}>{shelf.title}</h2>
              <Link prefetch={false} href={`/market?job=${encodeURIComponent(shelf.job)}` as Route}>
                {market.all}
              </Link>
            </header>
            <Wall wares={shelf.wares} />
          </section>
        ))}
        {yours}
      </Shelves>
    </main>
  );
}
