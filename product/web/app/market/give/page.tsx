import type { Metadata } from 'next';
import { Give } from '@/components/market/give.tsx';
import market from '@/components/market/market.module.css';
import styles from '@/components/market/offer.module.css';
import { offer } from '@/content/words/offer.ts';

export const metadata: Metadata = { title: offer.title };

/** "Let others use this": how somebody's own page looks, for the marketplace. */
export default function GivePage() {
  return (
    <main className={market.market}>
      <div className={styles.give}>
        <header>
          <h1>{offer.title}</h1>
          <p>{offer.about}</p>
        </header>
        <Give />
      </div>
    </main>
  );
}
