'use client';

import type { Files, Page } from '@hrizzup/page';
import { useRouter, useSearchParams } from 'next/navigation';
import { lazy, useEffect, useState, useSyncExternalStore } from 'react';
import { Button, IconButton } from '@/components/ui/button.tsx';
import { Drawer } from '@/components/ui/drawer.tsx';
import { Icon } from '@/components/ui/icons.tsx';
import { Wait } from '@/components/ui/states.tsx';
import { Switch } from '@/components/ui/switch.tsx';
import { toast } from '@/components/ui/toast.ts';
import { says } from '@/content/words/studio.ts';
import { linkWords } from '@/content/words/studio-links.ts';
import { studioAt } from '../addresses.ts';
import type { Link } from '../calls.ts';
import { Comes } from '../comes.tsx';
import { useGo } from '../go.ts';
import { Lost } from '../lost.tsx';
import type { Start } from '../open.ts';
import { usePage } from '../page-of.ts';
import { patient } from '../patient.ts';
import { copyText, sendLink } from '../send.ts';
import { useTouched } from '../use-touched.ts';
import styles from './links.module.css';
import { countOn, freshOn } from './shows.ts';
import { FirstLook } from './small-page.tsx';
import { isOver, nameOf, stands } from './standing.ts';
import { linksOf } from './store.ts';

const one = () => patient(() => import('./one-link.tsx'));
const make = () => patient(() => import('./make.tsx'));
const code = () => patient(() => import('./code.tsx'));
const OneLink = lazy(() => one().then((it) => ({ default: it.OneLink })));
const Make = lazy(() => make().then((it) => ({ default: it.Make })));
const Code = lazy(() => code().then((it) => ({ default: it.Code })));

/**
 * One page, many links. The first screen is the list; behind each link stands the page itself with a switch on every part. Which one
 * is open stands in the address, so the phone's own way back works.
 */
export function Links({
  id,
  start,
  behind = null,
}: {
  id: string;
  start: Start;
  /** How the page others see differs from this one. */
  behind?: { off: boolean; gone: readonly string[] } | null;
}) {
  const { page, files } = usePage(id, start);

  const store = linksOf(id);
  const now = useSyncExternalStore(store.listen, store.now, store.now);
  useEffect(() => {
    void store.load();
    const leave = () => void store.hurry();
    window.addEventListener('pagehide', leave);
    window.addEventListener('online', leave);
    return () => {
      leave();
      window.removeEventListener('pagehide', leave);
      window.removeEventListener('online', leave);
    };
  }, [store]);

  // What a tap opens here is fetched as soon as somebody touches the screen: a code is often held up where there is no connection.
  useTouched(() => void Promise.all([one(), make(), code()]).catch(() => {}));

  const visit = useGo();
  const search = useSearchParams();
  const open = now.links?.find((one) => one.id === search.get('link'));
  const [making, setMaking] = useState(false);
  const [held, setHeld] = useState<Link | null>(null);
  const go = (link: string | null) => {
    const to = new URL(window.location.href);
    if (link) to.searchParams.set('link', link);
    else to.searchParams.delete('link');
    window.history.pushState(null, '', to);
    window.scrollTo(0, 0);
  };

  return (
    <div className={styles.all}>
      {open ? (
        <Comes>
          <OneLink
            key={open.id}
            id={id}
            page={page}
            files={files}
            link={open}
            off={behind?.off ?? false}
            back={() => go(null)}
            code={() => setHeld(open)}
          />
        </Comes>
      ) : (
        <>
          <header className={styles.head}>
            <IconButton
              label={says.toPage}
              icon={<Icon name="back" />}
              onClick={() => visit(studioAt(id))}
            />
            <h1>{linkWords.title}</h1>
          </header>
          <main className={styles.list}>
            <p className={styles.lead}>{linkWords.says}</p>
            {behind && (
              <div className={styles.fresh}>
                <p>
                  {behind.off ? linkWords.allClosed : linkWords.behind}{' '}
                  {behind.gone.length > 0 &&
                    linkWords.still(behind.gone.slice(0, 3), behind.gone.length - 3)}
                </p>
                <Button href={studioAt(id, '/publish')}>
                  {behind.off ? linkWords.putBack : linkWords.again}
                </Button>
              </div>
            )}
            {now.links ? (
              <ul>
                {now.links.map((link) => (
                  <Card
                    key={link.id}
                    id={id}
                    page={page}
                    files={files}
                    link={link}
                    off={behind?.off ?? false}
                    open={() => go(link.id)}
                    code={() => setHeld(link)}
                    turn={(off) => store.change(link.id, { off })}
                  />
                ))}
              </ul>
            ) : now.state !== 'still' ? (
              <Lost
                why={now.state === 'later' ? 'not-here' : 'lost'}
                again={() => void store.load()}
              />
            ) : (
              <Wait says={says.wait} />
            )}
            {now.links && (
              <div className={styles.make}>
                <Button
                  kind="main"
                  full
                  icon={<Icon name="add" size={20} />}
                  onClick={() => setMaking(true)}
                >
                  {linkWords.make}
                </Button>
              </div>
            )}
          </main>
        </>
      )}
      <Drawer open={making} onClose={() => setMaking(false)} title={linkWords.make}>
        <Comes>
          {making && (
            <Make
              id={id}
              page={page}
              done={(link) => {
                setMaking(false);
                go(link.id);
              }}
            />
          )}
        </Comes>
      </Drawer>
      {held?.address && (
        <Comes>
          <Code
            url={held.address}
            name={held.sort === 'main' ? '' : held.name}
            onClose={() => setHeld(null)}
          />
        </Comes>
      )}
    </div>
  );
}

function Card({
  id,
  page,
  files,
  link,
  off,
  open,
  code,
  turn,
}: {
  id: string;
  page: Page;
  files: Files;
  link: Link;
  /** The whole page is off, so this link opens nothing either. */
  off: boolean;
  open: () => void;
  code: () => void;
  turn: (off: boolean) => void;
}) {
  const { shown, all, lines: without } = countOn(page, link);
  const fresh = freshOn(page, link).length;
  const live = Boolean(link.address) && !off && !link.off && !isOver(link);
  return (
    <li className={styles.card} data-off={live ? undefined : ''}>
      <button type="button" className={styles.cardOpen} onClick={open}>
        <span className={styles.cardPage} aria-hidden="true">
          <FirstLook page={page} files={files} link={link} />
        </span>
        <span className={styles.cardSays}>
          <b dir="auto">{nameOf(link)}</b>
          <span>{linkWords.shows(shown, all, without)}</span>
          <small>{off ? linkWords.closed : stands(link, id)}</small>
          {fresh > 0 && <em>{linkWords.fresh(fresh)}</em>}
        </span>
        <Icon name="next" size={20} />
      </button>
      <div className={styles.cardActs}>
        <Button kind="quiet" disabled={!link.address} onClick={() => void copyText(link.address)}>
          {linkWords.copy}
        </Button>
        <Button
          kind="quiet"
          disabled={!link.address}
          onClick={() => void sendLink(link.address, page.name)}
        >
          {linkWords.send}
        </Button>
        <Button kind="quiet" disabled={!link.address} onClick={code}>
          {linkWords.code}
        </Button>
        <Switch
          className={styles.cardTurn as string}
          label={null}
          aria-label={linkWords.openFor(nameOf(link))}
          checked={!link.off}
          onChange={(event) => {
            const off = !event.target.checked;
            turn(off);
            toast({
              says: off
                ? link.sort === 'main'
                  ? linkWords.mainClosed
                  : linkWords.closed
                : linkWords.opened,
              act: { says: says.undo, do: () => turn(!off) },
            });
          }}
        />
      </div>
    </li>
  );
}
