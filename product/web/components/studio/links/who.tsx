'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { Wait } from '@/components/ui/states.tsx';
import { Switch } from '@/components/ui/switch.tsx';
import { says } from '@/content/words/studio.ts';
import { linkWords } from '@/content/words/studio-links.ts';
import { studioAt } from '../addresses.ts';
import { useDesk } from '../desk.ts';
import { Lost } from '../lost.tsx';
import styles from './links.module.css';
import { seenBy, switchThings } from './shows.ts';
import { nameOf, stands } from './standing.ts';
import { linksOf } from './store.ts';

/** The other way round: one or a few things, and a switch for each link. */
export function Who({ things }: { things: readonly string[] }) {
  const { draft, page } = useDesk();
  const store = linksOf(draft.id);
  const now = useSyncExternalStore(store.listen, store.now, store.now);
  useEffect(() => {
    void store.load();
    return () => void store.hurry();
  }, [store]);
  const all = page.things.filter((one) => things.includes(one.id));
  if (!now.links && now.state !== 'still') {
    return (
      <Lost why={now.state === 'later' ? 'not-here' : 'lost'} again={() => void store.load()} />
    );
  }
  if (!now.links) return <Wait says={says.wait} />;
  return (
    <div className={styles.inside}>
      {now.links.map((link) => (
        <Switch
          key={link.id}
          label={nameOf(link)}
          help={stands(link, draft.id)}
          checked={all.length > 0 && all.every(seenBy(page, link).thing)}
          onChange={(event) =>
            store.change(link.id, switchThings(page, link, things, event.target.checked))
          }
        />
      ))}
      <p role="status" className={styles.quiet}>
        {linkWords.state[now.state]}
      </p>
      <Button href={studioAt(draft.id, '/links')}>{says.share.choose}</Button>
    </div>
  );
}
