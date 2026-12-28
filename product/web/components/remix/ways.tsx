'use client';

import type { Page } from '@hrizzup/page';
import { applied, mix } from '@hrizzup/remix';
import { useEffect, useMemo, useState } from 'react';
import { words } from '@/content/words/remix.ts';
import { AsItWas } from './as-it-was.tsx';
import type { Acts } from './dials.tsx';
import { useOneOf } from './one-of.ts';
import styles from './pictures.module.css';
import { type Drawing, type Drawn, Pictures } from './pictures.tsx';
import { shelf, withRecords } from './shelf.ts';

type Meeting = Drawing & {
  page: Page;
  /** What is laid on it: a list (`l_…`), a file (`f_…`), `name`, `facts/song`, `ground/linen`, `paint/ferry`, a thing, an element. */
  what: string;
  /** What it is laid on: a thing, a band, or `page`. */
  to: string;
};

/** Everything that could come of one thing laid on another, each on the page as it would be. */
export function useWays(base: Page, { what, to, files }: Pick<Meeting, 'what' | 'to' | 'files'>) {
  const ready = useRecords(base, what);
  return useMemo(
    () =>
      ready
        ? mix(base, shelf, what, to, { files, seed: wayOf(what, to) }).map(
            (one): Drawn => ({
              id: one.label,
              label: one.label,
              says: one.says,
              note: one.unread && words.unread,
              page: applied(base, one.ops),
              about: aboutOf(one, to),
            }),
          )
        : null,
    [ready, base, what, to, files],
  );
}

/** The same names every time it is worked out, so that what was shown on the way there is what is kept. */
export const wayOf = (what: string, to: string) => `${what} ${to}`;

/** Where to look: at what it left, or else at what it was laid on; a change to the whole page shows the page. */
function aboutOf({ ops, on }: { ops: readonly { do: string }[]; on?: string }, to: string): string {
  const whole = ops.every((op) => 'at' in op && String(op.at).startsWith('look/'));
  return whole ? 'page' : (on ?? to);
}

/** The records of what stands on the page and of what is held. Nothing can be said about a thing before its record is here. */
export function useRecords(page: Page, held?: string): boolean {
  const keys = useMemo(
    () =>
      [
        ...new Set([
          ...page.things.map((one) => one.is),
          ...(held && /^[a-z-]+\/[a-z0-9-]+$/.test(held) ? [held] : []),
        ]),
      ].sort(),
    [page, held],
  );
  const [ready, setReady] = useState<string>();
  const all = keys.join();
  // biome-ignore lint/correctness/useExhaustiveDependencies: the names, not the list that holds them
  useEffect(() => {
    let left = false;
    void withRecords(keys).then(() => !left && setReady(all));
    return () => {
      left = true;
    };
  }, [all]);
  return ready === all;
}

/**
 * What could come of it when one thing is laid on another: up to four small pictures. A tap puts one on the page, the next tap
 * another in its place. Where nothing sensible could come of it, that is said, and nothing happens.
 */
export function Ways({
  page,
  step,
  what,
  to,
  dropped = false,
  ...drawing
}: Meeting &
  Pick<Acts, 'step'> & {
    /** It was carried there and let go: the first way is on the page at once. */
    dropped?: boolean;
  }) {
  const { base, kept, put } = useOneOf(page, step);
  const ways = useWays(base, { what, to, files: drawing.files });
  const [falls, setFalls] = useState(dropped);
  const first = ways?.[0];
  // biome-ignore lint/correctness/useExhaustiveDependencies: once, as soon as the first way is there
  useEffect(() => {
    if (!falls || !first) return;
    setFalls(false);
    put(first.id, first.page, first.says);
  }, [falls, first]);
  if (ways?.length === 0) return <p className={styles.note}>{words.pour.apart}</p>;
  return (
    <div className={styles.all} data-one-of>
      <Pictures
        all={ways ?? [undefined, undefined]}
        kept={kept}
        put={(one) => put(one.id, one.page, one.says)}
        {...drawing}
      />
      <div className={styles.foot}>
        <AsItWas base={base} kept={kept} put={put} />
      </div>
    </div>
  );
}
