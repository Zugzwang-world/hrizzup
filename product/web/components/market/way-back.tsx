import type { Route } from 'next';
import Link from 'next/link';
import { market } from '@/content/words/market.ts';
import styles from './market.module.css';
import type { Way } from './ware.ts';

/**
 * Where a thing came from, one step after the other back to where it began, or what others made out of it. Each stands in its own
 * colours, so the way it changed can be seen; and never how many there are.
 */
export function WayBack({
  title,
  ways,
  back,
}: {
  title: string;
  ways: readonly Way[];
  back?: true;
}) {
  if (ways.length === 0) return null;
  return (
    <>
      <h2>{title}</h2>
      <ol className={styles.way} data-back={back}>
        {ways.map((way, at) => (
          <li key={`${way.href}${way.name}`}>
            {way.colours && (
              <span className={styles.stripes} aria-hidden="true">
                {way.colours.map((colour, which) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: five places, and two may hold the same colour
                  <span key={which} style={{ background: colour }} />
                ))}
              </span>
            )}
            <span>
              {way.href ? (
                <Link href={way.href as Route} prefetch={false} dir="auto">
                  {way.name}
                </Link>
              ) : (
                <span dir="auto">{way.name}</span>
              )}
              <small>
                {[
                  way.by && market.by(way.by),
                  way.example && market.isExample,
                  back && at === ways.length - 1 && market.began,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </small>
            </span>
          </li>
        ))}
      </ol>
    </>
  );
}
