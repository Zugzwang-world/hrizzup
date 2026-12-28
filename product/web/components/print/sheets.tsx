import type { FileFacts, Page, Records } from '@hrizzup/page';
import { card, flyer, matterOf, SIZES, share, type What } from '@hrizzup/print';
import type { CSSProperties } from 'react';
import { asSeen } from './as-seen.ts';
import { Paper, type Printed } from './paper.tsx';
import styles from './sheets.module.css';

/** Ten cards on an A4, two beside each other, and where the knife goes: marks outside them, from 5 mm off the edge of the paper. */
const TEN = Array.from({ length: 10 }, (_, at) => at);
const CUTS = [
  ...[0, 1, 2, 3, 4, 5].flatMap((row) => [`M6 ${11 + row * 55}h10`, `M194 ${11 + row * 55}h10`]),
  ...[0, 1, 2].flatMap((column) => [`M${20 + column * 85} 5v4`, `M${20 + column * 85} 288v4`]),
].join('');
/** Drawn behind the cards, so they are no thing of their own on the sheet. */
const MARKS = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297"><path d="${CUTS}" stroke="#777" stroke-width=".2"/></svg>`,
)}")`;

/** One millimetre, as long as the window is wide enough for the whole sheet; smaller on a small screen, where somebody only looks. */
const unitOf = (wide: number, whole: string) => `min(${whole}, calc(100vw / ${wide}))`;

/** What can be asked for: every size there is, and ten cards on one page. */
export type Sort = What | 'cards';
export const isSort = (what: string): what is Sort =>
  what === 'cards' || Object.hasOwn(SIZES, what);

/**
 * What goes to the printer or in front of the photographer: a flyer, ten cards on an A4 and then their backs, one card for a print shop
 * with colour running 3 mm over the edge, or a picture to share. Draws the page exactly as it is handed over: whoever calls gives it as
 * its link shows it.
 */
export function Sheets({
  what,
  n = 0,
  spare = false,
  meet,
  page: whole,
  files,
  link,
  shelf,
  real = false,
}: {
  what: Sort;
  n?: number;
  spare?: boolean;
  /** The code for "People I met", on the back of a card. */
  meet?: Printed | undefined;
  page: Page;
  files: Readonly<Record<string, FileFacts>>;
  link: Printed;
  shelf?: Records | undefined;
  /** In millimetres however narrow the window is: a phone prints it as large as a computer does. */
  real?: boolean;
}) {
  const page = asSeen(whole);
  const matter = matterOf(page, files, shelf);
  const more = { spare, meet: meet !== undefined };
  const drawn = { page, files, link };
  const unit = (wide: number) => (real ? '1mm' : unitOf(wide, '1mm'));
  if (what === 'cards' || what === 'card') {
    const { front, back } = card(matter, n, more);
    // Scanned after "we've met", it opens the place to leave a line.
    const sides = [
      { sheet: front, link },
      { sheet: back, link: meet ?? link },
    ];
    return (
      <div className={styles.sheets} data-what={what}>
        {what === 'card'
          ? sides.map((side, at) => (
              <Paper
                key={at === 0 ? 'front' : 'back'}
                {...drawn}
                {...side}
                what="card"
                bleed={3}
                unit={unit(91)}
              />
            ))
          : sides.map((side, at) => (
              <div
                key={at === 0 ? 'fronts' : 'backs'}
                className={styles.ten}
                style={{ '--u': unit(210), backgroundImage: MARKS } as CSSProperties}
              >
                {TEN.map((which) => (
                  <Paper key={which} {...drawn} {...side} what="card" unit={unit(210)} />
                ))}
              </div>
            ))}
      </div>
    );
  }
  const sheet =
    what === 'share' || what === 'square' ? share(matter, what, n) : flyer(matter, n, more);
  return (
    <div className={styles.sheets} data-what={what}>
      <Paper
        {...drawn}
        sheet={sheet}
        what={what}
        unit={what === 'flyer' ? unit(210) : unitOf(SIZES[what].wide, '6px')}
      />
    </div>
  );
}
