'use client';

import { type ElementRecord, newId } from '@hrizzup/page';
import { useState } from 'react';
import { SmallShelf } from '@/components/market/small-shelf.tsx';
import { thingOf } from '@/components/market/yours.ts';
import { says } from '@/content/words/studio.ts';
import { putNew, whereLooked } from './add.tsx';
import type { Desk } from './desk.ts';
import { useDesk } from './desk.ts';
import styles from './drawers.module.css';
import { fetchKnown } from './known.ts';

/** How a part must lie for an element to stand among its things. Rows and full pictures have no room for one: it gets its own part. */
const ROOMY = ['one', 'side', 'grid', 'strip', 'free'];

/** Where an element goes. Beside what was looked at, or under it. */
function whereFor(desk: Desk, at = whereLooked(desk)) {
  if (!('band' in at)) return at;
  const band = desk.page.bands.find((one) => one.id === at.band);
  return band && ROOMY.includes(band.way) ? at : { below: at.band, room: band?.room ?? desk.room };
}

/** The library in the "Add" drawer: a tap puts an element on the page, filled with what the page already says. */
export function FromShelf({ at }: { at?: ReturnType<typeof whereLooked> }) {
  const desk = useDesk();
  // Asked once: once the drawer is gone nobody looks at the same place any more.
  const [where] = useState(() => whereFor(desk, at));
  const pick = async (record: ElementRecord) => {
    const thing = thingOf(desk.draft.page, record, newId('thing'));
    await fetchKnown([thing]);
    putNew(desk, thing, where);
    const [field] = record.starts;
    desk.setOpen({ what: 'change', ...(field ? { field } : {}) });
  };
  return (
    <section className={styles.shelf}>
      <h3>{says.add.below}</h3>
      <SmallShelf page={desk.page} onPick={(record) => void pick(record)} />
    </section>
  );
}
