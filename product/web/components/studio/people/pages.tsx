'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { Button, IconButton } from '@/components/ui/button.tsx';
import { Icon } from '@/components/ui/icons.tsx';
import { Wait } from '@/components/ui/states.tsx';
import { toast } from '@/components/ui/toast.ts';
import { people } from '@/content/words/people.ts';
import { says } from '@/content/words/studio.ts';
import { studioAt } from '../addresses.ts';
import { ask, type Mine } from '../calls.ts';
import { whenOf } from '../days.ts';
import { Lost } from '../lost.tsx';
import { Poster } from '../try/poster.tsx';
import { starts } from '../try/starts.ts';
import tryStyles from '../try/try.module.css';
import { begin } from './begin.ts';
import styles from './people.module.css';

const words = people.pages;

/** Everything somebody has made: their own pages, and those for others with what became of them. */
export function Pages({
  here,
  made,
}: {
  here?: string | null;
  /** What the server knew already when it sent this screen. */
  made: readonly Mine[] | null;
}) {
  const router = useRouter();
  const [pages, setPages] = useState(made);
  const [lost, setLost] = useState('');
  const load = useCallback(async () => {
    const answer = await ask('page.mine', {});
    setLost(answer.ok ? '' : answer.why);
    if (answer.ok) setPages(answer.pages);
  }, []);
  useEffect(() => {
    if (!made) void load();
  }, [made, load]);
  const [begins, setBegins] = useState(false);
  const choosing = begins || pages?.length === 0;
  return (
    <div className={styles.all}>
      <header className={styles.head}>
        <IconButton
          label={says.toPage}
          icon={<Icon name="back" />}
          onClick={() => (begins ? setBegins(false) : router.push('/studio'))}
        />
        <h1>{choosing ? words.make : words.title}</h1>
      </header>
      <main className={styles.main} data-wide={choosing || undefined}>
        {lost && !pages ? (
          <Lost why={lost} again={() => void load()} />
        ) : !pages ? (
          <Wait says={says.wait} />
        ) : choosing ? (
          <Begin />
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
        {pages && !choosing && (
          <div className={styles.acts}>
            <Button onClick={() => setBegins(true)}>{words.make}</Button>
          </div>
        )}
      </main>
    </div>
  );
}

/** A few good beginnings, each a real page. The one that is tapped becomes this person's own. */
function Begin() {
  const router = useRouter();
  const [wait, setWait] = useState<string | null>(null);
  const make = async (which: string) => {
    const start = starts[which];
    if (!start || wait) return;
    setWait(which);
    const answer = await begin(start);
    if (answer.ok) return router.push(studioAt(answer.id));
    setWait(null);
    toast({ says: answer.says || says.lost, kind: 'wrong' });
  };
  return (
    <div className={tryStyles.choice}>
      <p>{words.beginSays}</p>
      <ul>
        {Object.entries(starts).map(([which, { page, files }]) => (
          <li key={which} aria-busy={wait === which}>
            <Poster page={page} files={files} />
            <button
              type="button"
              dir="auto"
              disabled={wait !== null}
              onClick={() => void make(which)}
            >
              {page.things.length > 0 ? page.name : says.trial.empty}
            </button>
            <small>{wait === which ? words.making : page.line || says.trial.emptySays}</small>
          </li>
        ))}
      </ul>
    </div>
  );
}
