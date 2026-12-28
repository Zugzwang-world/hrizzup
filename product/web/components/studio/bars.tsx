'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Button, IconButton } from '@/components/ui/button.tsx';
import { Icon, type IconName } from '@/components/ui/icons.tsx';
import { Tabs } from '@/components/ui/tabs.tsx';
import { says } from '@/content/words/studio.ts';
import { studioAt } from './addresses.ts';
import { ask } from './calls.ts';
import { isWondering, type Open, useDesk } from './desk.ts';
import { useGo } from './go.ts';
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
  const go = useGo();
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
  const undo = usePress(
    () => draft.undo(),
    () => setOpen({ what: 'steps' }),
  );

  return (
    <>
      <header className={styles.top} data-own="" data-aside="top">
        <div className={styles.topStart}>
          <IconButton
            label={says.pages}
            icon={<Icon name="back" />}
            onClick={() => go(trial ? '/studio/try' : '/studio/pages')}
          />
          <IconButton
            label={canUndo ? says.undo : says.nothingToUndo}
            icon={<Icon name="undo" />}
            aria-disabled={!canUndo}
            {...undo}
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
                onClick={() => go('/studio/messages')}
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

/** A button with a second thing behind it: a press does the one, holding it (or the menu key) the other. */
function usePress(does: () => void, held: () => void) {
  const resting = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const isHeld = useRef(false);
  const rest = () => {
    isHeld.current = true;
    held();
  };
  const go = () => clearTimeout(resting.current);
  useEffect(() => () => clearTimeout(resting.current), []);
  return {
    onPointerDown: (event: React.PointerEvent) => {
      isHeld.current = false;
      if (event.button === 0) resting.current = setTimeout(rest, 450);
    },
    onPointerUp: go,
    onPointerLeave: go,
    onPointerCancel: go,
    // A phone's own long press, a mouse's right button and the menu key say it too.
    onContextMenu: (event: React.MouseEvent) => {
      event.preventDefault();
      go();
      if (!isHeld.current) rest();
    },
    onClick: (event: React.MouseEvent) => {
      go();
      // The click that a browser still sends after the hold. One from a key comes without a press before it.
      if (isHeld.current && event.detail > 0) return;
      does();
    },
  };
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
