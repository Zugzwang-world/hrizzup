'use client';

import type { FileFacts, Page, Records } from '@hrizzup/page';
import { card, flyer, matterOf, SIZES, share } from '@hrizzup/print';
import { type ComponentProps, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { Switch } from '@/components/ui/switch.tsx';
import { Tabs } from '@/components/ui/tabs.tsx';
import { print } from '@/content/words/print.ts';
import { asSeen } from './as-seen.ts';
import { Paper, type Printed } from './paper.tsx';
import styles from './sheets.module.css';

const SORTS = ['flyer', 'card', 'share'] as const;
type Sort = (typeof SORTS)[number];

/** What is printed, exactly: enough to draw the same sheet again somewhere else. */
export type Wanted = {
  what: 'flyer' | 'cards' | 'card' | 'share' | 'square';
  n: number;
  spare: boolean;
  meet: boolean;
};

/**
 * Flyer, business card and share picture of one link, to look at and to choose from. What stands here is the sheet itself, only
 * smaller, so nothing is different on paper. `onMake` hands back a file; the studio gives it `print.make`.
 */
export function ToPrint({
  page: whole,
  files,
  link,
  meet,
  shelf,
  sorts = SORTS,
  onMake,
}: {
  /** The page as this link shows it. */
  page: Page;
  files: Readonly<Record<string, FileFacts>>;
  link: Printed;
  /** The code for "People I met", when they have one. */
  meet?: Printed;
  /** The records of its elements, so what is listed in them can be printed too. */
  shelf?: Records;
  /** Which there are to choose from. */
  sorts?: readonly Sort[];
  onMake: (wanted: Wanted, as: 'pdf' | 'picture') => Promise<void> | void;
}) {
  const [sort, setSort] = useState<Sort>('flyer');
  const [at, setAt] = useState<Record<Sort, number>>({ flyer: 0, card: 0, share: 0 });
  const [spare, setSpare] = useState(false);
  const [met, setMet] = useState(false);
  const [busy, setBusy] = useState('');
  const page = useMemo(() => asSeen(whole), [whole]);
  const matter = useMemo(() => matterOf(page, files, shelf), [page, files, shelf]);
  const n = at[sort];
  const turn = (step: number) => setAt({ ...at, [sort]: Math.max(0, n + step) });
  const asks = Boolean(meet) && met;

  const make = async (what: Wanted['what'], as: 'pdf' | 'picture') => {
    setBusy(what);
    try {
      await onMake(
        { what, n, spare: spare && sort !== 'share', meet: asks && sort === 'card' },
        as,
      );
    } finally {
      setBusy('');
    }
  };
  const button = (what: Wanted['what'], as: 'pdf' | 'picture', main = false) => (
    <Button kind={main ? 'main' : 'plain'} wait={busy === what} onClick={() => make(what, as)}>
      {print.get[what]}
    </Button>
  );

  const drawn = { page, files, link };
  const sides = card(matter, n, { spare, meet: asks });
  return (
    <div className={styles.choose}>
      <Tabs
        label={print.title}
        items={sorts.map((id) => ({ id, says: print.sorts[id] }))}
        value={sort}
        onChange={(id) => setSort(id as Sort)}
      />
      <div className={styles.desk} data-sort={sort} aria-live="polite">
        {sort === 'flyer' && <Lies {...drawn} sheet={flyer(matter, n, { spare })} what="flyer" />}
        {sort === 'card' && (
          <>
            <Lies {...drawn} sheet={sides.front} what="card" />
            <Lies {...drawn} link={asks && meet ? meet : link} sheet={sides.back} what="card" />
          </>
        )}
        {sort === 'share' && (
          <>
            <Lies {...drawn} sheet={share(matter, 'share', n)} what="share" />
            <Lies {...drawn} sheet={share(matter, 'square', n)} what="square" />
          </>
        )}
        <p className={styles.long}>{print.long}</p>
      </div>
      <div className={styles.turns}>
        <Button kind="quiet" onClick={() => turn(-1)} disabled={n === 0}>
          {print.before}
        </Button>
        <Button onClick={() => turn(1)}>{print.another}</Button>
      </div>
      {sort !== 'share' && (
        <Switch
          label={print.spare}
          help={print.spareHelp}
          checked={spare}
          onChange={(event) => setSpare(event.target.checked)}
        />
      )}
      {sort === 'card' && meet && (
        <Switch
          label={print.meet}
          help={print.meetHelp}
          checked={met}
          onChange={(event) => setMet(event.target.checked)}
        />
      )}
      <div className={styles.gets}>
        {sort === 'flyer' && button('flyer', 'pdf', true)}
        {sort === 'card' && [
          <span key="ten">{button('cards', 'pdf', true)}</span>,
          <span key="one">{button('card', 'pdf')}</span>,
        ]}
        {sort === 'share' && [
          <span key="wide">{button('share', 'picture', true)}</span>,
          <span key="square">{button('square', 'picture')}</span>,
        ]}
      </div>
    </div>
  );
}

/** A sheet as wide as the room it lies in. Its way and its words are its key: another layout is another sheet, not this one bent. */
function Lies(sheet: Omit<ComponentProps<typeof Paper>, 'unit' | 'bleed'>) {
  return (
    <div className={styles.lies} data-what={sheet.what}>
      <Paper
        key={`${sheet.sheet.way} ${sheet.link.url}`}
        {...sheet}
        unit={`calc(100cqw / ${SIZES[sheet.what].wide})`}
      />
    </div>
  );
}
