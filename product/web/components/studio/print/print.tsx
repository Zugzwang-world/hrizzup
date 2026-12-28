'use client';

import type { Records } from '@hrizzup/page';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState, useTransition } from 'react';
import { createPortal } from 'react-dom';
import type { ToPrint as Paper } from '@/app/studio/open.ts';
import { Sheets } from '@/components/print/sheets.tsx';
import { ToPrint, type Wanted } from '@/components/print/to-print.tsx';
import { Button, IconButton } from '@/components/ui/button.tsx';
import { Icon } from '@/components/ui/icons.tsx';
import { Pick } from '@/components/ui/pick.tsx';
import { toast } from '@/components/ui/toast.ts';
import { says } from '@/content/words/studio.ts';
import { linkWords } from '@/content/words/studio-links.ts';
import { paperWords as words } from '@/content/words/studio-print.ts';
import { studioAt } from '../addresses.ts';
import styles from './print.module.css';

type Sheet = Wanted & { what: 'flyer' | 'cards' | 'card' };

/** A flyer and business cards of one link, printed by the browser itself: what lies on this screen is what comes out of the printer. */
export function Print({
  id,
  origin,
  page,
  files,
  records,
  links,
  at,
  old,
}: Paper & { id: string; origin: string }) {
  const router = useRouter();
  const [moves, start] = useTransition();
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const shelf = useMemo<Records>(
    () => ({ get: (is, ver) => records.find((one) => one.key === is && one.version === ver) }),
    [records],
  );
  const typed = links.find((one) => one.id === at?.id)?.says;
  const link = { url: at?.url ?? origin, ...(typed ? { says: typed } : {}) };
  const publish = () => router.push(studioAt(id, '/publish'));

  const make = (wanted: Wanted) => {
    if (!at) return void toast({ says: words.notLive, act: { says: words.publish, do: publish } });
    if (wanted.what === 'share' || wanted.what === 'square') return;
    setSheet({ ...wanted, what: wanted.what });
  };

  return (
    <div className={styles.all}>
      <header className={styles.head}>
        <IconButton
          label={says.toPage}
          icon={<Icon name="back" />}
          onClick={() => router.push(studioAt(id))}
        />
        <h1>{words.title}</h1>
      </header>
      <main className={styles.main}>
        <p>{words.says}</p>
        {(!at || old) && (
          <div className={styles.note}>
            <p>{at ? words.old : words.notLive}</p>
            <Button onClick={publish}>{at ? linkWords.again : words.publish}</Button>
          </div>
        )}
        {links.length > 1 && at && (
          <div className={styles.which} aria-busy={moves}>
            <Pick
              label={words.which}
              name="link"
              items={links.map((one) => ({ id: one.id, says: one.name || linkWords.main }))}
              value={[at.id]}
              onChange={([one]) =>
                one &&
                start(() =>
                  router.replace(studioAt(id, '/print', { link: one }), { scroll: false }),
                )
              }
            />
            <p>{words.whichSays}</p>
          </div>
        )}
        <ToPrint
          key={at?.id ?? ''}
          page={page}
          files={files}
          link={link}
          shelf={shelf}
          sorts={SORTS}
          onMake={make}
        />
        <p>{words.how}</p>
      </main>
      {sheet && (
        <OnPaper name={`${page.name}, ${words.file[sheet.what]}`} done={() => setSheet(null)}>
          <Sheets
            real
            what={sheet.what}
            n={sheet.n}
            spare={sheet.spare}
            page={page}
            files={files}
            link={link}
            shelf={shelf}
          />
        </OnPaper>
      )}
    </div>
  );
}

const SORTS = ['flyer', 'card'] as const;

/** Lays the sheet out where nobody sees it, in its real size, and opens the print window once its letters and pictures are there. */
function OnPaper({
  name,
  done,
  children,
}: {
  /** What the file is called when somebody keeps it. */
  name: string;
  done: () => void;
  children: React.ReactNode;
}) {
  const [box, setBox] = useState<HTMLElement | null>(null);
  useEffect(() => {
    if (!box) return;
    let over = false;
    const title = document.title;
    const go = async () => {
      await document.fonts.ready;
      const pictures = [...box.querySelectorAll('img')];
      await Promise.all(pictures.map((one) => one.decode().catch(() => undefined)));
      for (let frame = 0; frame < 3; frame += 1) await new Promise(requestAnimationFrame);
      if (over) return;
      document.title = name;
      window.addEventListener('afterprint', done, { once: true });
      window.print();
    };
    void go();
    return () => {
      over = true;
      document.title = title;
      window.removeEventListener('afterprint', done);
    };
  }, [box, name, done]);
  return createPortal(
    <div ref={setBox} className={styles.paper} aria-hidden="true">
      {children}
    </div>,
    document.body,
  );
}
