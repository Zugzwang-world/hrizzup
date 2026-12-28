'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { market } from '@/content/words/market.ts';
import css from './market.module.css';
import type { PickedUp, Ticket } from './pick-up.ts';

/** What a tap needs is fetched when somebody reaches for the button, not by everybody who only looks. */
const reach = () => import('./pick-up.ts');
const soon = () => void reach().catch(() => undefined);

/** "Put it on my page": one tap, and the studio opens with it there. Without a page yet, it is the first thing on a new one. */
export function Take({ what }: { what: PickedUp }) {
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState('');
  const ticket = useRef<Ticket>(null);
  /** Somebody who has gone on to another page meanwhile isn't pulled away from it. */
  const here = useRef(true);

  // Back from the studio the browser may show this page as it was left: the button waits for nothing any more, and a tap is a new wish.
  useEffect(() => {
    here.current = true;
    const again = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      ticket.current = null;
      setBusy(false);
    };
    window.addEventListener('pageshow', again);
    return () => {
      here.current = false;
      window.removeEventListener('pageshow', again);
    };
  }, []);

  const take = async () => {
    setBusy(true);
    setWrong('');
    const picked = await reach()
      .then(({ newTicket, pickUp }) => {
        ticket.current ??= newTicket();
        return pickUp(what, ticket.current);
      })
      .catch(() => ({ says: market.notTaken }));
    if (!here.current) return;
    if ('to' in picked) return window.location.assign(picked.to);
    setWrong(picked.says);
    setBusy(false);
  };
  return (
    <div className={css.take}>
      <Button kind="main" wait={busy} onPointerEnter={soon} onFocus={soon} onClick={take}>
        {'look' in what ? market.takeLook : market.take}
      </Button>
      {wrong && <p role="alert">{wrong}</p>}
    </div>
  );
}
