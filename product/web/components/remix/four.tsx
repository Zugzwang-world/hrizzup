'use client';

import type { Page } from '@hrizzup/page';
import { applied, type Concept, four, wants } from '@hrizzup/remix';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { Failed } from '@/components/ui/states.tsx';
import { words } from '@/content/words/remix.ts';
import { AsItWas } from './as-it-was.tsx';
import type { Acts } from './dials.tsx';
import { useOneOf } from './one-of.ts';
import styles from './pictures.module.css';
import { type Drawing, type Drawn, Pictures } from './pictures.tsx';
import { shelf, withCards, withRecords } from './shelf.ts';
import { useStay } from './use-stay.ts';

/** So many records are fetched before four are chosen: enough for four different kinds, few enough to be there with the tap. */
const LOADED = 14;
const NONE: readonly string[] = [];
const WAITING: readonly undefined[] = [undefined, undefined, undefined, undefined];

type Idea = { one: Concept; page: Page };
/** What was found, and what for. `all` is null where the shelf couldn't be reached. */
type Found = { base: Page; what: string; all: readonly Idea[] | null };

async function ideas(base: Page, what: string, as: Parameters<typeof four>[3]): Promise<Idea[]> {
  await withCards();
  await withRecords(wants(base, shelf, what, as).slice(0, LOADED));
  return four(base, shelf, what, as).map((one) => ({ one, page: applied(base, one.ops) }));
}

/**
 * Four other ways for a thing, a part of the page or the whole page to be, as small living pictures. A tap puts one on the page;
 * the next tap puts another in its place, never on top of it. What it held always comes along.
 */
export function Four({
  what,
  page,
  step,
  wide = false,
  ...drawing
}: Pick<Acts, 'step'> &
  Drawing & {
    /** A thing (`t_…`), a band (`b_…`), or `page`. */
    what: string;
    page: Page;
  }) {
  const { files } = drawing;
  const title = useId();
  const { base, kept, put } = useOneOf(page, step);
  const [seen, setSeen] = useState<{ what: string; ids: readonly string[] }>({ what, ids: [] });
  const shown = seen.what === what ? seen.ids : NONE;
  const setShown = (ids: readonly string[]) => setSeen({ what, ids });
  const [found, setFound] = useState<Found | null>(null);
  // what was thought of for another page, or another thing, is never on offer
  const now = found?.base === base && found.what === what ? found : null;
  const all = now?.all;
  const asked = useRef(0);
  const stay = useStay();

  const think = useCallback(
    async (seen: readonly string[]) => {
      const turn = ++asked.current;
      const as = { shown: seen, files };
      const is = await ideas(base, what, as).catch(() => null);
      // somebody tapped something else meanwhile
      if (turn === asked.current) setFound({ base, what, all: is });
    },
    [base, what, files],
  );
  useEffect(() => {
    void think(shown);
    return () => {
      asked.current++;
    };
  }, [think, shown]);

  const sort = what === 'page' ? 'page' : what.startsWith('b_') ? 'band' : 'thing';
  const pictures = useMemo(
    () =>
      all?.map(
        ({ one, page: then }): Drawn => ({
          id: one.id,
          label: one.label,
          says: one.says,
          note: one.unread && words.unread,
          page: then,
          about: sort === 'page' ? sort : (one.seen ?? one.on ?? what),
        }),
      ),
    [all, sort, what],
  );

  if (all === null) {
    return (
      <Failed
        happened={words.four.failed}
        safe={words.four.safe}
        act={{ says: words.four.retry, do: () => void think(shown) }}
      />
    );
  }
  const over = all?.length === 0;
  return (
    <section className={styles.all} aria-labelledby={title} data-one-of {...stay}>
      <h3 id={title} tabIndex={-1}>
        {over && !shown.length ? words.four.none : words.four[sort]}
      </h3>
      {over ? (
        shown.length ? (
          <p>{words.four.all}</p>
        ) : null
      ) : (
        <Pictures
          all={pictures ?? WAITING}
          kept={kept}
          put={(one) => put(one.id, one.page, one.says)}
          {...drawing}
          // how a part lies is seen where there is room beside it
          wide={sort === 'page' ? wide : sort === 'band'}
        />
      )}
      <div className={styles.foot}>
        {over && shown.length ? (
          <Button onClick={() => setShown([])}>{words.four.again}</Button>
        ) : over ? null : (
          <Button onClick={() => setShown([...shown, ...(all ?? []).map((drawn) => drawn.one.id)])}>
            {words.four.more}
          </Button>
        )}
        <AsItWas base={base} kept={kept} put={put} />
      </div>
    </section>
  );
}
