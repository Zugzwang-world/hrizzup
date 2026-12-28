'use client';

import type { Page } from '@hrizzup/page';
import { applied, parts } from '@hrizzup/remix';
import { useId, useMemo } from 'react';
import { words } from '@/content/words/remix.ts';
import { AsItWas } from './as-it-was.tsx';
import type { Acts } from './dials.tsx';
import { useOneOf } from './one-of.ts';
import styles from './pictures.module.css';
import { type Drawing, type Drawn, Pictures } from './pictures.tsx';
import { shelf } from './shelf.ts';
import { useRecords } from './ways.tsx';

/**
 * One thing only from somebody else's page: its paper, its colours, how its titles are made, the way a photo is held. Each is shown
 * on one's own page, so that nobody has to imagine it. A page that isn't open to others gives nothing.
 */
export function Take({
  theirs,
  mine,
  thing,
  on,
  from,
  by,
  step,
  ...drawing
}: Pick<Acts, 'step'> &
  Drawing & {
    theirs: Page;
    mine: Page;
    /** One of their things, and one of mine that gets it. Left out: what belongs to the whole page. */
    thing?: string;
    on?: string;
    /** Where their page stands, and whose it is. */
    from?: string;
    by?: string;
  }) {
  const title = useId();
  const { base, kept, put } = useOneOf(mine, step);
  const both = useRecords(theirs);
  const ready = useRecords(base) && both;
  const all = useMemo(
    () =>
      ready
        ? parts(theirs, base, shelf, {
            ...(thing ? { thing } : {}),
            ...(on ? { on } : {}),
            ...(from ? { page: from } : {}),
            ...(by ? { by } : {}),
          }).map(
            (one): Drawn => ({
              id: one.part,
              label: one.label,
              says: one.says,
              page: applied(base, one.ops),
              about: on ?? 'page',
            }),
          )
        : null,
    [ready, theirs, base, thing, on, from, by],
  );
  return (
    <section className={styles.all} aria-labelledby={title} data-one-of>
      <h3 id={title}>{words.take.title}</h3>
      <p>
        {all?.length
          ? words.take.says
          : theirs.open
            ? all
              ? words.take.none
              : words.take.says
            : words.take.closed}
      </p>
      {all?.length === 0 ? null : (
        <Pictures
          all={all ?? [undefined, undefined, undefined, undefined]}
          kept={kept}
          put={(one) => put(one.id, one.page, one.says)}
          {...drawing}
        />
      )}
      <div className={styles.foot}>
        <AsItWas base={base} kept={kept} put={put} />
      </div>
    </section>
  );
}
