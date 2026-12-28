import { opening } from '@/components/wall/opening.ts';
import type { WallPage } from '@/components/wall/wall.ts';
import { PageWindow } from '@/components/wall/window.tsx';
import { market } from '@/content/words/market.ts';
import styles from './market.module.css';
import { hrefOf } from './ware.ts';

/** Whole pages whose look can be taken, each drawn as it is and not as a picture of itself. */
export function Pages({ pages }: { pages: readonly WallPage[] }) {
  return (
    <ul className={styles.pages}>
      {pages.map((one) => (
        <li key={one.id}>
          <PageWindow
            one={{ ...one, href: hrefOf({ kind: 'page', slug: one.id }) }}
            page={opening(one.page, 2)}
            awake={false}
            later
          />
          <span className={styles.name}>
            <span dir="auto">{one.page.name}</span>
            {one.example && <span className={styles.example}>{market.isExample}</span>}
          </span>
          <span className={styles.does} dir="auto">
            {one.what}
          </span>
        </li>
      ))}
    </ul>
  );
}
