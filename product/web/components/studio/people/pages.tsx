'use client';

import { emptyPage } from '@hrizzup/page';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { Button, IconButton } from '@/components/ui/button.tsx';
import { Icon } from '@/components/ui/icons.tsx';
import { Empty, Failed, Wait } from '@/components/ui/states.tsx';
import { toast } from '@/components/ui/toast.ts';
import { people } from '@/content/words/people.ts';
import { says } from '@/content/words/studio.ts';
import { studioAt } from '../addresses.ts';
import { ask, type Mine } from '../calls.ts';
import { whenOf } from '../days.ts';
import styles from './people.module.css';

const words = people.pages;

/** Everything somebody has made: their own pages, and those for others with what became of them. */
export function Pages({ here }: { here?: string | null }) {
  const router = useRouter();
  const [pages, setPages] = useState<readonly Mine[] | null>(null);
  const [lost, setLost] = useState(false);
  const load = useCallback(async () => {
    const answer = await ask('page.mine', {});
    setLost(!answer.ok);
    if (answer.ok) setPages(answer.pages);
  }, []);
  useEffect(() => void load(), [load]);
  const [wait, setWait] = useState(false);
  const make = async () => {
    setWait(true);
    const answer = await ask('page.start', { page: emptyPage('person', words.first) });
    if (answer.ok) return router.push(studioAt(answer.id));
    setWait(false);
    toast({ says: answer.says || says.lost, kind: 'wrong' });
  };
  return (
    <div className={styles.all}>
      <header className={styles.head}>
        <IconButton
          label={says.toPage}
          icon={<Icon name="back" />}
          onClick={() => router.push('/studio')}
        />
        <h1>{words.title}</h1>
      </header>
      <main className={styles.main}>
        {lost && !pages ? (
          <Failed happened={says.lost} act={{ says: words.open, do: () => void load() }} />
        ) : !pages ? (
          <Wait says={says.wait} />
        ) : pages.length === 0 ? (
          <Empty
            title={words.none}
            says={words.noneSays}
            act={{ says: words.make, do: () => void make() }}
          />
        ) : (
          <ul className={styles.pages}>
            {pages.map((one) => (
              <li key={one.id}>
                <a href={studioAt(one.id)} aria-current={one.id === here ? 'page' : undefined}>
                  <b dir="auto">{one.name}</b>
                  <span>
                    {one.gift
                      ? people.gift.states[one.gift.state](one.gift.to)
                      : one.address
                        ? `${words.live}: ${one.address.replace(/^https?:\/\//, '')}`
                        : words.notLive}
                  </span>
                  <small>{one.id === here ? words.here : whenOf(one.touched)}</small>
                </a>
              </li>
            ))}
          </ul>
        )}
        {pages && pages.length > 0 && (
          <div className={styles.acts}>
            <Button wait={wait} onClick={() => void make()}>
              {words.make}
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
