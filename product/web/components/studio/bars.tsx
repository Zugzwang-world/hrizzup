'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Button, IconButton } from '@/components/ui/button.tsx';
import { Icon, type IconName } from '@/components/ui/icons.tsx';
import { Tabs } from '@/components/ui/tabs.tsx';
import { says } from '@/content/words/studio.ts';
import { studioAt } from './addresses.ts';
import { ask } from './calls.ts';
import { isWondering, type Open, useDesk } from './desk.ts';
import styles from './studio.module.css';
import { isTrial } from './try/ids.ts';

const TOOLS: readonly { what: 'add' | 'look' | 'ideas' | 'ai' | 'share'; icon: IconName }[] = [
  { what: 'add', icon: 'add' },
  { what: 'look', icon: 'look' },
  { what: 'ideas', icon: 'ideas' },
  { what: 'ai', icon: 'ai' },
  { what: 'share', icon: 'share' },
];

/** Cards and pouring lie in the drawer of ideas. */
const isOn = (tool: string, open: string | undefined): boolean =>
  tool === open || (tool === 'ideas' && isWondering(open));

export function Bars({
  view,
  setView,
}: {
  view: 'phone' | 'laptop';
  setView: (view: 'phone' | 'laptop') => void;
}) {
  const { draft, open, setOpen, page } = useDesk();
  const router = useRouter();
  const trial = isTrial(draft.id);
  const news = useNews(!trial);
  const canUndo = useSyncExternalStore(
    (changed) => draft.on(changed),
    () => draft.canUndo,
    () => false,
  );
  const saved = useSyncExternalStore(
    (changed) => draft.on(changed),
    () => draft.live.saved,
    () => 'yes' as const,
  );

  return (
    <>
      <header className={styles.top} data-own="" data-aside="top">
        <div className={styles.topStart}>
          <IconButton
            label={says.pages}
            icon={<Icon name="back" />}
            onClick={() => router.push(trial ? '/studio/try' : '/studio/pages')}
          />
          <IconButton
            label={canUndo ? says.undo : says.nothingToUndo}
            icon={<Icon name="undo" />}
            aria-disabled={!canUndo}
            disabled={!canUndo}
            onClick={() => draft.undo()}
            onContextMenu={(event) => {
              event.preventDefault();
              setOpen({ what: 'steps' });
            }}
          />
          <span className={styles.saved} data-saved={saved}>
            {trial && saved === 'yes' ? says.trial.stays : says.saved[saved]}
          </span>
        </div>
        <Tabs
          className={styles.views as string}
          label={says.views}
          value={view}
          onChange={(id) => setView(id as 'phone' | 'laptop')}
          items={[
            { id: 'phone', says: says.phone },
            { id: 'laptop', says: says.laptop },
          ]}
        />
        <div className={styles.topEnd}>
          {trial ? (
            <Button kind="main" onClick={() => setOpen({ what: 'share' })}>
              {says.publish}
            </Button>
          ) : (
            <>
              <IconButton
                label={says.pile.title}
                icon={<Icon name="message" />}
                {...(news ? { mark: says.pile.fresh } : {})}
                onClick={() => router.push('/studio/messages')}
              />
              <Button kind="main" href={studioAt(draft.id, page.gift ? '/give' : '/publish')}>
                {page.gift ? says.gift.give : says.publish}
              </Button>
            </>
          )}
        </div>
      </header>
      <nav className={styles.tools} aria-label="Tools" data-own="" data-aside="tools">
        {TOOLS.map(({ what, icon }) => (
          <IconButton
            key={what}
            word
            label={says.bar[what]}
            icon={<Icon name={icon} />}
            pressed={isOn(what, open?.what)}
            onClick={() => setOpen(isOn(what, open?.what) ? null : ({ what } as Open))}
          />
        ))}
      </nav>
    </>
  );
}

/** Whether somebody wrote. Asked when the studio opens and whenever one comes back to it, never on a clock. */
function useNews(on: boolean): boolean {
  const [news, setNews] = useState(false);
  useEffect(() => {
    if (!on) return;
    const look = () => {
      if (document.hidden) return;
      void ask('talk.new', {}).then((answer) => answer.ok && setNews(answer.fresh));
    };
    look();
    document.addEventListener('visibilitychange', look);
    return () => document.removeEventListener('visibilitychange', look);
  }, [on]);
  return news;
}
