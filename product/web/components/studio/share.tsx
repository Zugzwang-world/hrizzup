'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { Wait } from '@/components/ui/states.tsx';
import { people } from '@/content/words/people.ts';
import { says } from '@/content/words/studio.ts';
import { studioAt } from './addresses.ts';
import { useDesk } from './desk.ts';
import { Code } from './links/code.tsx';
import styles from './links/links.module.css';
import { nameOf, stands } from './links/links.tsx';
import { countOn } from './links/shows.ts';
import { linksOf } from './links/store.ts';
import { Lost } from './lost.tsx';
import { copyText, sendLink } from './send.ts';

/** "Share": the page's links as they stand, and the way to who sees what. */
export function Share() {
  const { draft, page } = useDesk();
  const store = linksOf(draft.id);
  const { links, state } = useSyncExternalStore(store.listen, store.now, store.now);
  const [code, setCode] = useState<string | null>(null);
  useEffect(() => void store.load(), [store]);
  if (!links && state !== 'still') {
    return <Lost why={state === 'later' ? 'not-here' : 'lost'} again={() => void store.load()} />;
  }
  if (!links) return <Wait says={says.wait} />;
  const shown = links.find((one) => one.id === code);
  const live = links.some((one) => one.address);
  return (
    <div className={styles.share}>
      {!live && (
        <div className={styles.fresh}>
          <p>{says.share.notYet}</p>
          <Button kind="main" href={studioAt(draft.id, '/publish')}>
            {says.publish}
          </Button>
        </div>
      )}
      {live && (
        <ul>
          {links
            .filter((one) => one.address && !one.off)
            .map((link) => {
              const { shown: some, all } = countOn(page, link);
              return (
                <li key={link.id}>
                  <div>
                    <b dir="auto">{nameOf(link)}</b>
                    <small>
                      {says.links.shows(some, all)}. {stands(link, draft.id)}
                    </small>
                  </div>
                  <div className={styles.shareActs}>
                    <Button onClick={() => void sendLink(link.address, page.name)}>
                      {says.links.send}
                    </Button>
                    <Button kind="quiet" onClick={() => void copyText(link.address)}>
                      {says.links.copy}
                    </Button>
                    <Button kind="quiet" onClick={() => setCode(link.id)}>
                      {says.links.codeShort}
                    </Button>
                  </div>
                </li>
              );
            })}
        </ul>
      )}
      <Button kind={live ? 'main' : 'plain'} full href={studioAt(draft.id, '/links')}>
        {says.share.choose}
      </Button>
      <p className={styles.quiet}>{says.share.chooseSays}</p>
      {live && (
        <div className={styles.fresh}>
          <p>{people.met.says}</p>
          <Button href="/studio/code">{people.met.show}</Button>
        </div>
      )}
      {shown?.address && (
        <Code
          url={shown.address}
          name={shown.sort === 'main' ? '' : shown.name}
          onClose={() => setCode(null)}
        />
      )}
    </div>
  );
}
