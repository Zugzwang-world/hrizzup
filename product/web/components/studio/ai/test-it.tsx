'use client';

import { newId } from '@hrizzup/page';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { Failed, Wait } from '@/components/ui/states.tsx';
import { says as studio } from '@/content/words/studio.ts';
import { ai as says } from '@/content/words/studio-ai.ts';
import { studioAt } from '../addresses.ts';
import { ask, type Guest } from '../calls.ts';
import styles from './ai.module.css';
import { useInvite } from './invite.ts';
import { ToCopy } from './steps.tsx';

const words = says.connect;

/** Whether an AI finds the way in: it needs a page to come to, so the newest one of whoever is here is taken. */
export function TestIt() {
  const [page, setPage] = useState<string | null | undefined>();
  const [asked, setAsked] = useState(false);
  const look = async () => {
    setAsked(true);
    const mine = await ask('page.mine', {});
    setPage(mine.ok ? (mine.pages[0]?.id ?? null) : null);
  };
  if (!asked) return <Button onClick={() => void look()}>{words.test}</Button>;
  if (page === undefined) return <Wait says={studio.wait} />;
  if (page === null)
    return (
      <div className={styles.part}>
        <p>{words.noPage}</p>
        <Button kind="main" href="/start">
          {words.start}
        </Button>
      </div>
    );
  return <Knocks id={page} />;
}

function Knocks({ id }: { id: string }) {
  const { code, lost, again } = useInvite(id);
  const [guest, setGuest] = useState<Guest | null>(null);
  useEffect(() => {
    if (guest) return;
    let rev = 0;
    const screen = newId('step');
    const look = async () => {
      if (document.hidden) return;
      const now = await ask('steps.since', { id, rev, screen });
      if (!now.ok) return;
      rev = now.rev;
      if (now.here.ai) setGuest(now.here.ai);
    };
    const timer = setInterval(() => void look(), 2000);
    return () => clearInterval(timer);
  }, [id, guest]);
  if (lost) return <Failed happened={studio.lost} act={{ says: says.again, do: again }} />;
  if (!code) return <Wait says={studio.wait} />;
  return (
    <div className={styles.part}>
      <p>{words.testSays}</p>
      <ToCopy text={says.claude.line(code)} label={words.test} />
      {guest ? (
        <>
          <p role="status">
            <strong>{words.knocked(guest.name)}</strong>
          </p>
          <Button kind="main" href={studioAt(id)}>
            {words.toStudio}
          </Button>
        </>
      ) : (
        <p className={styles.waits} role="status">
          {words.nobody}
        </p>
      )}
    </div>
  );
}
