import { shown } from '@hrizzup/page';
import { card, flyer, matterOf, SIZES, share, type What } from '@hrizzup/print';
import { shelf } from '@hrizzup/shelf/all';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { CSSProperties } from 'react';
import { asSeen } from '@/components/print/as-seen.ts';
import { found } from '@/components/print/find.ts';
import { Ready } from '@/components/print/fits.tsx';
import { Paper, type Printed } from '@/components/print/paper.tsx';
import styles from '@/components/print/sheets.module.css';

type Props = {
  params: Promise<{ what: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const metadata: Metadata = { title: 'To print', robots: { index: false } };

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

/**
 * The sheets the photographer photographs: `/print/flyer`, `/print/cards` (ten on an A4, then their backs), `/print/card` (one, for a
 * print shop, with colour running 3 mm over the edge), `/print/share` and `/print/square`. A stand-in for the page it prints: `?of=`
 * names an example, until `print.make` hands over a page as its link shows it.
 */
export default async function Print({ params, searchParams }: Props) {
  const [{ what }, asked] = await Promise.all([params, searchParams]);
  const one = found(asked.of);
  if (!one) notFound();
  const n = Math.max(0, Math.min(99, Number.parseInt(String(asked.n ?? 0), 10) || 0));
  const more = { spare: asked.spare === '1', meet: asked.meet === '1' };
  const page = asSeen(shown(one.page, { shows: { hide: [], rooms: null } }, shelf));
  const matter = matterOf(page, one.files, shelf);
  const link: Printed = {
    url: `https://hrizzup.com/${one.word}`,
    says: `hrizzup.com/${one.word}`,
  };
  const drawn = { page, files: one.files, link };

  if (what === 'cards' || what === 'card') {
    const { front, back } = card(matter, n, more);
    const sides = [
      { sheet: front, link },
      // Scanned after "we've met", it opens the place to leave a line.
      { sheet: back, link: more.meet ? { url: `${link.url}/met` } : link },
    ];
    return (
      <main className={styles.sheets} data-what={what}>
        {what === 'card'
          ? sides.map((side, at) => (
              <Paper
                key={at === 0 ? 'front' : 'back'}
                {...drawn}
                {...side}
                what="card"
                bleed={3}
                unit={unitOf(91, '1mm')}
              />
            ))
          : sides.map((side, at) => (
              <div
                key={at === 0 ? 'fronts' : 'backs'}
                className={styles.ten}
                style={{ '--u': unitOf(210, '1mm'), backgroundImage: MARKS } as CSSProperties}
              >
                {TEN.map((which) => (
                  <Paper key={which} {...drawn} {...side} what="card" unit={unitOf(210, '1mm')} />
                ))}
              </div>
            ))}
        <Ready />
      </main>
    );
  }
  if (!Object.hasOwn(SIZES, what)) notFound();
  const size = what as What;
  const sheet =
    size === 'share' || size === 'square' ? share(matter, size, n) : flyer(matter, n, more);
  return (
    <main className={styles.sheets} data-what={what}>
      <Paper
        {...drawn}
        sheet={sheet}
        what={size}
        unit={unitOf(SIZES[size].wide, size === 'flyer' ? '1mm' : '6px')}
      />
      <Ready />
    </main>
  );
}
