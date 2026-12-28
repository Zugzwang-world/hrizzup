'use client';

import type { Page } from '@hrizzup/page';
import { useCallback, useEffect, useState } from 'react';
import { Button, IconButton } from '@/components/ui/button.tsx';
import { Dialog } from '@/components/ui/dialog.tsx';
import { Icon } from '@/components/ui/icons.tsx';
import { Qr } from '@/components/ui/qr.tsx';
import { Empty, Wait } from '@/components/ui/states.tsx';
import { toast } from '@/components/ui/toast.ts';
import { people } from '@/content/words/people.ts';
import { says } from '@/content/words/studio.ts';
import { linkWords } from '@/content/words/studio-links.ts';
import { PRINTS_CODES } from '../addresses.ts';
import { ask } from '../calls.ts';
import { useGo } from '../go.ts';
import { Lost } from '../lost.tsx';
import { sendLink } from '../send.ts';
import styles from './people.module.css';

const words = people.met;

/** The code one holds up when two people meet: large, bright, with the name, and nothing else on the screen. */
export function MyCode({ name }: { name: string }) {
  const go = useGo();
  const [mine, setMine] = useState<{
    name: string;
    kind: Page['kind'];
    address: string | null;
  } | null>(null);
  const [lost, setLost] = useState('');
  const [sure, setSure] = useState(false);
  const load = useCallback(async (renew = false) => {
    const answer = await ask('meet.code', renew ? { renew: true } : {});
    setLost(answer.ok ? '' : answer.why);
    if (answer.ok) setMine(answer);
    return answer.ok;
  }, []);
  useEffect(() => void load(), [load]);

  // The screen stays bright while somebody else's phone looks at it.
  useEffect(() => {
    let lock: WakeLockSentinel | undefined;
    void navigator.wakeLock
      ?.request('screen')
      .then((one) => {
        lock = one;
      })
      .catch(() => {});
    return () => void lock?.release().catch(() => {});
  }, []);

  return (
    <div className={styles.code}>
      <IconButton label={says.toPage} icon={<Icon name="back" />} onClick={() => go('/studio')} />
      <main>
        {lost && !mine ? (
          <Lost why={lost} again={() => void load()} />
        ) : !mine ? (
          <>
            <h1 dir="auto">{words.scan(name)}</h1>
            <Wait says={says.wait}>
              <span className={styles.square} />
            </Wait>
            <p>{words.says}</p>
          </>
        ) : !mine.address ? (
          <Empty
            title={words.show}
            says={words.noPage}
            act={{ says: says.publish, href: '/studio/publish' }}
          />
        ) : (
          <>
            <h1 dir="auto">{words.scan(mine.name)}</h1>
            <Qr value={mine.address} label={words.scan(mine.name)} />
            <p>{words.says}</p>
            <div className={styles.acts}>
              <Button onClick={() => void sendLink(mine.address as string, mine.name)}>
                {linkWords.send}
              </Button>
              {PRINTS_CODES && <Button href="/studio/print">{words.print}</Button>}
              <Button kind="quiet" onClick={() => setSure(true)}>
                {words.renew}
              </Button>
            </div>
          </>
        )}
      </main>
      {sure && (
        <Dialog
          open
          onClose={() => setSure(false)}
          title={words.renewAsk}
          act={{
            says: words.renew,
            do: () => {
              setSure(false);
              void load(true).then((ok) => ok && toast({ says: words.renewed }));
            },
          }}
        >
          {words.renewSays}
        </Dialog>
      )}
    </div>
  );
}
