'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { Wait } from '@/components/ui/states.tsx';
import { people } from '@/content/words/people.ts';
import { says } from '@/content/words/studio.ts';
import { linkWords } from '@/content/words/studio-links.ts';
import { studioAt } from './addresses.ts';
import { useDesk } from './desk.ts';
import { Code } from './links/code.tsx';
import styles from './links/links.module.css';
import { countOn } from './links/shows.ts';
import { nameOf, stands } from './links/standing.ts';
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
              const { shown: some, all, lines } = countOn(page, link);
              return (
                <li key={link.id}>
                  <div>
                    <b dir="auto">{nameOf(link)}</b>
                    <small>
                      {linkWords.shows(some, all, lines)}. {stands(link, draft.id)}
                    </small>
                  </div>
                  <div className={styles.shareActs}>
                    <Button onClick={() => void sendLink(link.address, page.name)}>
                      {linkWords.send}
                    </Button>
                    <Button kind="quiet" onClick={() => void copyText(link.address)}>
                      {linkWords.copy}
                    </Button>
                    <Button kind="quiet" onClick={() => setCode(link.id)}>
                      {linkWords.codeShort}
                    </Button>
                    <Button
                      kind="quiet"
                      href={studioAt(draft.id, '/print', { link: link.id })}
                      aria-label={linkWords.printFor(nameOf(link))}
                    >
                      {linkWords.print}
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
