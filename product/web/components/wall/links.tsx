import { dress } from '@hrizzup/remix';
import Link from 'next/link';
import { Sheet } from '@/components/sheet';
import { Screen } from '@/components/ui/screen.tsx';
import { front } from '@/content/words/front.ts';
import { Glass } from './glass.tsx';
import styles from './links.module.css';
import { opening } from './opening.ts';
import wall from './wall.module.css';
import type { WallPage } from './wall.ts';

type Linked = NonNullable<WallPage['links']>;

/** One page as each of its links shows it, side by side: small, as on somebody's phone. */
export function Links({ one }: { one: WallPage }) {
  return (
    <ul className={styles.links}>
      {[{ word: '', name: front.links.all, page: one.page }, ...(one.links ?? [])].map(
        ({ word, name, page }) => (
          <li key={word}>
            <Glass
              className={`${wall.glass} ${styles.phone}`}
              later
              style={{ background: dress(page.look).ground }}
            >
              <Sheet page={opening(page, 4)} files={one.files} mode="still" awake={false} later />
            </Glass>
            <a href={word ? `${one.href}/${word}` : one.href}>{name}</a>
          </li>
        ),
      )}
    </ul>
  );
}

/** Above an example with several links: which one is open, and the others to try. */
export function LinksBar({
  href,
  name,
  links,
  open,
}: {
  href: string;
  name: string;
  links: Linked;
  open: string;
}) {
  return (
    <Screen className={styles.slim}>
      <nav className={styles.bar} aria-label={front.links.title}>
        <p>{front.links.here(name)}</p>
        <ul>
          {[{ word: '', name: front.links.all }, ...links].map((link) => (
            <li key={link.word}>
              <Link
                href={link.word ? `${href}/${link.word}` : href}
                prefetch={false}
                aria-current={link.word === open ? 'page' : undefined}
              >
                {link.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </Screen>
  );
}
