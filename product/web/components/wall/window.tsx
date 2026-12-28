import type { Page } from '@hrizzup/page';
import { dress } from '@hrizzup/remix';
import { Sheet } from '@/components/sheet';
import { front } from '@/content/words/front.ts';
import { bandsOnPhone } from './opening.ts';
import styles from './wall.module.css';
import type { WallPage } from './wall.ts';

/**
 * A look at one page: the page itself, drawn as a visitor sees it, behind glass. A tap anywhere opens it. To a screen reader it is
 * one link with the page's name, not a second website inside this one.
 */
export function PageWindow({
  one,
  page,
  awake = false,
  later = false,
}: {
  one: WallPage;
  /** The part of it to draw. */
  page: Page;
  awake?: boolean;
  /** Below the first screen: its letters and pictures wait until somebody comes near. */
  later?: boolean;
}) {
  return (
    <div className={styles.window}>
      <div
        className={styles.glass}
        data-later={later || undefined}
        data-phone={bandsOnPhone(page)}
        // Its own ground is there before the page is drawn: nobody scrolls past black holes.
        style={{ background: dress(page.look).ground }}
        inert
        aria-hidden="true"
      >
        <Sheet
          page={page}
          files={one.files}
          stills={one.stills}
          mode="still"
          awake={awake}
          later={later}
        />
      </div>
      <a className={styles.over} href={one.href}>
        <span>{front.open(one.page.name)}</span>
      </a>
    </div>
  );
}

/** Whose page it is, under or beside its window. */
export function Whose({ one }: { one: WallPage }) {
  return (
    <p className={styles.whose}>
      <a href={one.href} className={styles.whoseName} dir="auto">
        {one.page.name}
      </a>
      <span dir="auto">{one.what}</span>
      {one.example && <span className={styles.example}>{front.example}</span>}
    </p>
  );
}
