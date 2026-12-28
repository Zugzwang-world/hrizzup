'use client';

import type { ElementRecord, Page } from '@hrizzup/page';
import { load } from '@hrizzup/shelf/load';
import { useEffect, useRef, useState } from 'react';
import { market } from '@/content/words/market.ts';
import styles from './market.module.css';
import { Shown } from './shelves.tsx';
import type { Ware, Wish } from './ware.ts';
import { waresFor } from './wares-for.ts';

/**
 * The marketplace in a drawer, beside the page it is for: what goes with that page stands first, nothing goes into the address, and
 * a tap picks a thing instead of opening it.
 */
export function SmallShelf({
  page,
  onPick,
}: {
  page?: Page;
  onPick: (record: ElementRecord) => void;
}) {
  const [wares, setWares] = useState<readonly Ware[] | 'failed'>();
  const [wish, setWish] = useState<Wish>({});
  const [wrong, setWrong] = useState('');
  const busy = useRef(false);
  // The order is the page's as it was when the shelf was opened: things don't change places under somebody's finger.
  const [opened] = useState(page);

  useEffect(() => {
    let here = true;
    waresFor(opened).then(
      (found) => here && setWares(found),
      () => here && setWares('failed'),
    );
    return () => {
      here = false;
    };
  }, [opened]);

  if (wares === 'failed') return <p className={styles.none}>{market.failed}</p>;
  if (!wares) return <p className={styles.none}>{market.coming}</p>;
  // One at a time: a second tap while the first is on its way isn't a second wish.
  const pick = async ({ is }: Ware) => {
    if (!is || busy.current) return;
    busy.current = true;
    setWrong('');
    const record = await load(is.key, is.version).catch(() => undefined);
    busy.current = false;
    if (record) onPick(record);
    else setWrong(record === null ? market.gone : market.notTaken);
  };
  return (
    <>
      {wrong && (
        <p className={styles.none} role="alert">
          {wrong}
        </p>
      )}
      <Shown wares={wares} wish={wish} onChange={setWish} onPick={pick} small />
    </>
  );
}
