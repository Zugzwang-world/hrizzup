import type { CSSProperties } from 'react';
import styles from './market.module.css';
import { FULL, rows, type Screen, type Share } from './rows.ts';
import { hrefOf, type Laid, lay, type Ware } from './ware.ts';

const SCREENS = Object.keys(FULL) as Screen[];

/** A thing's share of its row on every kind of screen, for the style sheet to pick from. */
const styleOf = (at: number, shares: readonly (readonly Share[])[]) =>
  Object.fromEntries(
    SCREENS.flatMap((screen, which) => {
      const { width = 100, gaps = 0 } = shares[which]?.[at] ?? {};
      return [
        [`--${screen}`, `${width.toFixed(3)}%`],
        [`--${screen}-gaps`, gaps.toFixed(3)],
      ];
    }),
  ) as CSSProperties;

/**
 * Things on a wall, each in its own shape: rows of equal height that fill the width, in the order they come. Pictures large, words
 * small, no box around anything. With `onPick` they are chosen here instead of opened (the drawer in the studio).
 */
export function Wall({
  wares,
  first = false,
  onPick,
  label,
}: {
  wares: readonly Ware[];
  /** On the first screen: its first pictures are fetched at once. */
  first?: boolean;
  onPick?: (ware: Ware) => void;
  label?: string;
}) {
  const laid = lay(wares);
  const ratios = laid.map((one) => one.ware.shape[one.shape]);
  const shares = SCREENS.map((screen) => rows(ratios, FULL[screen]));
  return (
    <ul className={styles.wall} aria-label={label}>
      {laid.map((one, at) => (
        <li key={`${one.ware.kind}/${one.ware.slug}`} style={styleOf(at, shares)}>
          {onPick ? (
            <button type="button" className={styles.ware} onClick={() => onPick(one.ware)}>
              <Inside one={one} soon={first && at < 3} />
            </button>
          ) : (
            <a className={styles.ware} href={hrefOf(one.ware)}>
              <Inside one={one} soon={first && at < 3} />
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}

/**
 * How wide a wide one stands: the whole row on a phone, about half of it on a laptop. On a phone a little less is said, so that a
 * screen of ordinary sharpness takes the small photograph, which is as sharp there, and only a very fine one the large.
 */
const HOW_WIDE = '(min-width: 700px) 45vw, 85vw';

function Inside({ one: { ware, shape }, soon }: { one: Laid; soon: boolean }) {
  const ratio = ware.shape[shape];
  const tall = 480;
  return (
    <>
      <span
        className={styles.picture}
        data-later={!soon || undefined}
        data-object={ware.object || undefined}
        style={{ aspectRatio: ratio.toFixed(4) }}
      >
        {/* biome-ignore lint/performance/noImgElement: a finished photograph of an element, already in its size and format */}
        <img
          src={ware.still[shape] ?? ware.still.wide ?? ware.still.narrow}
          {...(shape === 'wide' && ware.still.wide && ware.still.small
            ? { srcSet: `${ware.still.small} 640w, ${ware.still.wide} 960w`, sizes: HOW_WIDE }
            : {})}
          alt=""
          width={Math.round(tall * ratio)}
          height={tall}
          loading={soon ? 'eager' : 'lazy'}
          {...(soon ? { fetchPriority: 'high' } : {})}
          decoding="async"
        />
      </span>
      <span className={styles.name}>{ware.name}</span>
      {ware.does && <span className={styles.does}>{ware.does}</span>}
    </>
  );
}
