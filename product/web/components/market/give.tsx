'use client';

import type { Page } from '@hrizzup/page';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { Pick } from '@/components/ui/pick.tsx';
import { Empty, Failed, Wait } from '@/components/ui/states.tsx';
import { offer } from '@/content/words/offer.ts';
import { call } from '@/lib/studio/call.ts';
import styles from './offer.module.css';
import { ownPages } from './offer.ts';

type Mine = { id: string; name: string };
type Form = typeof import('./offer-form.tsx').OfferForm;

/** Somebody's own pages, and the one whose look they give away. What draws a page is fetched only by whoever has one. */
export function Give() {
  const [mine, setMine] = useState<readonly Mine[]>();
  const [at, setAt] = useState('');
  const [one, setOne] = useState<{ id: string; page: Page; Form: Form }>();
  const [missed, setMissed] = useState(false);

  /** The page tapped last: an answer for another one comes too late and changes nothing. */
  const newest = useRef('');

  const open = useCallback(async (id: string) => {
    newest.current = id;
    setAt(id);
    setMissed(false);
    const [got, form] = await Promise.all([
      call('page.get', { id }),
      import('./offer-form.tsx').catch(() => null),
    ]);
    if (newest.current !== id) return;
    if (got.ok && form) setOne({ id, page: got.page, Form: form.OfferForm });
    else setMissed(true);
  }, []);

  const begin = useCallback(async () => {
    setMissed(false);
    const answer = await call('page.mine', {});
    if (!answer.ok) return setMissed(true);
    const pages = ownPages(answer.pages);
    setMine(pages);
    if (pages[0]) await open(pages[0].id);
  }, [open]);

  useEffect(() => {
    void begin();
  }, [begin]);

  if (mine?.length === 0) {
    return (
      <Empty title={offer.none} says={offer.noneSays} act={{ says: offer.make, href: '/start' }} />
    );
  }
  const here = one?.id === at ? one : undefined;
  return (
    <>
      {mine && mine.length > 1 && (
        <Pick
          label={offer.which}
          name="page"
          items={mine.map(({ id, name }) => ({ id, says: name }))}
          value={[at]}
          onChange={([id]) => id && open(id)}
        />
      )}
      {missed ? (
        <Failed
          happened={offer.missed}
          safe={offer.safe}
          act={{ says: offer.again, do: () => (at ? open(at) : begin()) }}
        />
      ) : here ? (
        <here.Form
          key={here.id}
          id={here.id}
          page={here.page}
          after={
            <>
              <Button kind="main" href="/market">
                {offer.toMarket}
              </Button>
              <Button href={`/studio?page=${here.id}`} prefetch={false}>
                {offer.toPage}
              </Button>
            </>
          }
        />
      ) : (
        <Wait says={offer.coming}>
          <span className={styles.shape} />
        </Wait>
      )}
    </>
  );
}
