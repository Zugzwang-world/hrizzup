'use client';

import type { Files, Page } from '@hrizzup/page';
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Button, IconButton } from '@/components/ui/button.tsx';
import { Drawer } from '@/components/ui/drawer.tsx';
import { Icon } from '@/components/ui/icons.tsx';
import { Switch } from '@/components/ui/switch.tsx';
import { Tabs } from '@/components/ui/tabs.tsx';
import { says } from '@/content/words/studio.ts';
import { linkWords } from '@/content/words/studio-links.ts';
import type { Link } from '../calls.ts';
import { copyText, sendLink } from '../send.ts';
import { About } from './about.tsx';
import { AsList } from './as-list.tsx';
import styles from './links.module.css';
import { named } from './names.ts';
import {
  countOn,
  freshOn,
  linesOf,
  seenBy,
  startWith,
  switchLine,
  switchThings,
  type Turned,
} from './shows.ts';
import { useSize } from './size.tsx';
import { isOver, nameOf } from './standing.ts';
import { linksOf } from './store.ts';
import { GUTTER, Switches } from './switches.tsx';

/** How they looked at the last link: the next one opens the same way. */
let looked: 'page' | 'list' = 'page';

/** Behind one link: the page itself with a switch on every part. */
export function OneLink({
  id,
  page,
  files,
  link,
  off,
  back,
  code,
}: {
  id: string;
  page: Page;
  files: Files;
  link: Link;
  /** The whole page is off: no link opens it. */
  off: boolean;
  back: () => void;
  code: () => void;
}) {
  const store = linksOf(id);
  const { state } = useSyncExternalStore(store.listen, store.now, store.now);
  const [view, setView] = useState(looked);
  const [room, setRoom] = useState('');
  const [lines, setLines] = useState<string | null>(null);
  const [about, setAbout] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(0);
  useLayoutEffect(() => {
    const node = stage.current;
    if (!node) return;
    const lay = () => setWide(node.clientWidth);
    lay();
    const watch = new ResizeObserver(lay);
    watch.observe(node);
    return () => watch.disconnect();
  }, []);

  const { size, at, choose } = useSize();
  const change = (turned: Turned) => store.change(link.id, turned);
  const { isOn } = seenBy(page, link);
  const fresh = freshOn(page, link).map((one) => one.id);
  const { shown, all, lines: without } = countOn(page, link);
  const inside = lines ? page.things.find((one) => one.id === lines) : undefined;
  const live = Boolean(link.address) && !off && !link.off && !isOver(link);

  return (
    <>
      <header className={styles.head}>
        <IconButton label={linkWords.title} icon={<Icon name="back" />} onClick={back} />
        <div>
          <h1 dir="auto">{nameOf(link)}</h1>
          <p role="status" data-state={state}>
            {(state === 'kept' && link.sort === 'main'
              ? linkWords.keptMain
              : linkWords.state[state]) || linkWords.shows(shown, all, without)}
          </p>
        </div>
      </header>
      <main className={styles.one} data-view={view}>
        <div className={styles.over}>
          <p className={styles.lead}>{linkWords.tap}</p>
          {fresh.length > 0 && (
            <div className={styles.fresh}>
              <p>{linkWords.fresh(fresh.length)}</p>
              <Button onClick={() => change(switchThings(page, link, fresh, true))}>
                {linkWords.showFresh}
              </Button>
              <Button kind="quiet" onClick={() => change(switchThings(page, link, fresh, false))}>
                {linkWords.keepBack}
              </Button>
            </div>
          )}
          <div className={styles.ways}>
            <Tabs
              className={styles.views as string}
              label={says.views}
              value={view}
              onChange={(to) => {
                looked = to as typeof view;
                setView(looked);
              }}
              items={[
                { id: 'page', says: linkWords.page },
                { id: 'list', says: linkWords.list },
              ]}
            />
            <fieldset className={styles.start}>
              <legend>{linkWords.showLegend}</legend>
              <Button kind="quiet" onClick={() => change(startWith(page, link, 'everything'))}>
                {linkWords.starts.everything}
              </Button>
              <Button kind="quiet" onClick={() => change(startWith(page, link, 'nothing'))}>
                {linkWords.noneShort}
              </Button>
            </fieldset>
          </div>
        </div>
        <div className={styles.names}>
          <AsList page={page} files={files} link={link} change={change} openLines={setLines} />
        </div>
        <div className={styles.whole}>
          {choose}
          {page.rooms.length > 0 && (
            <Tabs
              label={linkWords.page}
              value={room}
              onChange={setRoom}
              items={[{ id: '', says: says.front }, ...page.rooms].map((one) => ({
                id: one.id,
                says: 'name' in one ? one.name : one.says,
              }))}
            />
          )}
          <div ref={stage} className={styles.stage}>
            {wide > 0 && (
              <Switches
                key={`${room} ${size}`}
                page={page}
                room={room}
                files={files}
                link={link}
                width={size === 'laptop' ? wide - GUTTER : Math.min(wide - GUTTER, 440)}
                at={at}
                change={change}
                openLines={setLines}
              />
            )}
          </div>
        </div>
      </main>
      <nav className={styles.acts} aria-label={linkWords.about}>
        <IconButton
          word
          label={linkWords.copy}
          icon={<Icon name="copy" />}
          disabled={!link.address}
          onClick={() => void copyText(link.address)}
        />
        <IconButton
          word
          label={linkWords.send}
          icon={<Icon name="send" />}
          disabled={!link.address}
          onClick={() => void sendLink(link.address, page.name)}
        />
        <IconButton
          word
          label={linkWords.codeShort}
          icon={<Icon name="code" />}
          disabled={!link.address}
          onClick={code}
        />
        <IconButton
          word
          label={linkWords.seeShort}
          icon={<Icon name="see" />}
          disabled={!live}
          onClick={async () => {
            // What the server gives, not what this screen thinks it gives: the last switch has to be there first.
            const there = window.open('', '_blank');
            await store.hurry();
            if (!there) return window.location.assign(link.address);
            there.opener = null;
            there.location.replace(link.address);
          }}
        />
        <IconButton
          word
          label={linkWords.more}
          icon={<Icon name="dots" />}
          onClick={() => setAbout(true)}
        />
      </nav>
      <Drawer
        open={Boolean(inside)}
        onClose={() => setLines(null)}
        beside
        tall="half"
        from="left"
        title={inside ? named(page, inside).name : ''}
      >
        {inside && (
          <div className={styles.inside}>
            {linesOf(page, inside).map((line) => (
              <Switch
                key={line.key}
                label={linkWords.lineNames[line.fact ?? ''] ?? (line.name || linkWords.noName)}
                checked={isOn(line.key)}
                onChange={(event) =>
                  change(switchLine(page, link, inside, line.key, event.target.checked))
                }
              />
            ))}
          </div>
        )}
      </Drawer>
      <Drawer open={about} onClose={() => setAbout(false)} title={linkWords.about}>
        <About id={id} link={link} off={off} gone={back} close={() => setAbout(false)} />
      </Drawer>
    </>
  );
}
