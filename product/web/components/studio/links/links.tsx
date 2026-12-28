'use client';

import type { Files, Page } from '@hrizzup/page';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Button, IconButton } from '@/components/ui/button.tsx';
import { Drawer } from '@/components/ui/drawer.tsx';
import { Field } from '@/components/ui/field.tsx';
import { Icon } from '@/components/ui/icons.tsx';
import { Pick } from '@/components/ui/pick.tsx';
import { Wait } from '@/components/ui/states.tsx';
import { Switch } from '@/components/ui/switch.tsx';
import { Tabs } from '@/components/ui/tabs.tsx';
import { toast } from '@/components/ui/toast.ts';
import { says } from '@/content/words/studio.ts';
import { studioAt } from '../addresses.ts';
import type { Link } from '../calls.ts';
import { dayOf } from '../days.ts';
import { Lost } from '../lost.tsx';
import { type Start, usePage } from '../open.ts';
import { copyText, sendLink } from '../send.ts';
import { isTrial } from '../try/ids.ts';
import { About } from './about.tsx';
import { AsList } from './as-list.tsx';
import { Code } from './code.tsx';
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
import { FirstLook } from './small-page.tsx';
import { linksOf } from './store.ts';
import { GUTTER, Switches } from './switches.tsx';

export const nameOf = (link: Link) => (link.sort === 'main' ? says.links.main : link.name);
export const isOver = (link: Link) => Boolean(link.ends && Date.parse(link.ends) <= Date.now());

/** Whom a link opens for, in one line. */
export function stands(link: Link, page: string): string {
  if (link.off) return says.links.closed;
  if (isOver(link)) return says.links.ended;
  if (!link.address) return isTrial(page) ? says.trial.noAddress : says.links.notLive;
  if (link.ends) return says.links.ends(dayOf(link.ends));
  return link.sort === 'main' ? says.links.mainSays : says.links.privateSays;
}

/**
 * One page, many links. The first screen is the list; behind each link stands the page itself with a switch on every part. Which one
 * is open stands in the address, so the phone's own way back works.
 */
export function Links({ id, start }: { id: string; start: Start }) {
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

  const router = useRouter();
  const search = useSearchParams();
  const open = now.links?.find((one) => one.id === search.get('link'));
  const [making, setMaking] = useState(false);
  const [code, setCode] = useState<Link | null>(null);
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
        <OneLink
          key={open.id}
          id={id}
          page={page}
          files={files}
          link={open}
          back={() => go(null)}
          code={() => setCode(open)}
        />
      ) : (
        <>
          <header className={styles.head}>
            <IconButton
              label={says.toPage}
              icon={<Icon name="back" />}
              onClick={() => router.push(studioAt(id))}
            />
            <h1>{says.links.title}</h1>
          </header>
          <main className={styles.list}>
            <p className={styles.lead}>{says.links.says}</p>
            {now.links ? (
              <ul>
                {now.links.map((link) => (
                  <Card
                    key={link.id}
                    id={id}
                    page={page}
                    files={files}
                    link={link}
                    open={() => go(link.id)}
                    code={() => setCode(link)}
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
                  {says.links.make}
                </Button>
              </div>
            )}
          </main>
        </>
      )}
      <Drawer open={making} onClose={() => setMaking(false)} title={says.links.make}>
        <Make
          id={id}
          page={page}
          done={(link) => {
            setMaking(false);
            go(link.id);
          }}
        />
      </Drawer>
      {code?.address && (
        <Code
          url={code.address}
          name={code.sort === 'main' ? '' : code.name}
          onClose={() => setCode(null)}
        />
      )}
    </div>
  );
}

function Card({
  id,
  page,
  files,
  link,
  open,
  code,
  turn,
}: {
  id: string;
  page: Page;
  files: Files;
  link: Link;
  open: () => void;
  code: () => void;
  turn: (off: boolean) => void;
}) {
  const { shown, all } = countOn(page, link);
  const fresh = freshOn(page, link).length;
  const live = Boolean(link.address) && !link.off && !isOver(link);
  return (
    <li className={styles.card} data-off={live ? undefined : ''}>
      <button type="button" className={styles.cardOpen} onClick={open}>
        <span className={styles.cardPage} aria-hidden="true">
          <FirstLook page={page} files={files} link={link} />
        </span>
        <span className={styles.cardSays}>
          <b dir="auto">{nameOf(link)}</b>
          <span>{says.links.shows(shown, all)}</span>
          <small>{stands(link, id)}</small>
          {fresh > 0 && <em>{says.links.fresh(fresh)}</em>}
        </span>
        <Icon name="next" size={20} />
      </button>
      <div className={styles.cardActs}>
        <Button kind="quiet" disabled={!link.address} onClick={() => void copyText(link.address)}>
          {says.links.copy}
        </Button>
        <Button
          kind="quiet"
          disabled={!link.address}
          onClick={() => void sendLink(link.address, page.name)}
        >
          {says.links.send}
        </Button>
        <Button kind="quiet" disabled={!link.address} onClick={code}>
          {says.links.code}
        </Button>
        <Switch
          className={styles.cardTurn as string}
          label={null}
          aria-label={says.links.openFor(nameOf(link))}
          checked={!link.off}
          onChange={(event) => {
            const off = !event.target.checked;
            turn(off);
            toast({
              says: off
                ? link.sort === 'main'
                  ? says.links.mainClosed
                  : says.links.closed
                : says.links.opened,
              act: { says: says.undo, do: () => turn(!off) },
            });
          }}
        />
      </div>
    </li>
  );
}

function Make({ id, page, done }: { id: string; page: Page; done: (link: Link) => void }) {
  const [name, setName] = useState('');
  const [first, setFirst] = useState<'everything' | 'nothing'>('everything');
  const [wait, setWait] = useState(false);
  const [wrong, setWrong] = useState('');
  return (
    <form
      className={styles.form}
      onSubmit={async (event) => {
        event.preventDefault();
        if (!name.trim() || wait) return;
        setWait(true);
        const start = startWith(page, { show: [], hide: [], news: 'hide' }, first);
        const answer = await linksOf(id).make({ name: name.trim(), ...start });
        setWait(false);
        if (answer.ok) done(answer.link);
        else setWrong(answer.says || says.links.state.waits);
      }}
    >
      <Field
        label={says.links.who}
        help={says.links.whoHelp}
        wrong={wrong || undefined}
        value={name}
        maxLength={60}
        data-first=""
        autoComplete="off"
        onChange={(event) => setName(event.target.value)}
      />
      <div className={styles.quick}>
        {says.links.whoFor.map((one) => (
          <button key={one} type="button" onClick={() => setName(one)}>
            {one}
          </button>
        ))}
      </div>
      <Pick
        label={says.links.start}
        name="link-start"
        value={[first]}
        items={(['everything', 'nothing'] as const).map((one) => ({
          id: one,
          says: says.links.starts[one],
          note: says.links.startsNote[one],
        }))}
        onChange={([to]) => setFirst(to as typeof first)}
      />
      <Button kind="main" type="submit" full disabled={!name.trim()} wait={wait}>
        {says.links.makeIt}
      </Button>
    </form>
  );
}

function OneLink({
  id,
  page,
  files,
  link,
  back,
  code,
}: {
  id: string;
  page: Page;
  files: Files;
  link: Link;
  back: () => void;
  code: () => void;
}) {
  const store = linksOf(id);
  const { state } = useSyncExternalStore(store.listen, store.now, store.now);
  const [view, setView] = useState<'page' | 'list'>('page');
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

  const change = (turned: Turned) => store.change(link.id, turned);
  const { isOn } = seenBy(page, link);
  const fresh = freshOn(page, link).map((one) => one.id);
  const { shown, all } = countOn(page, link);
  const inside = lines ? page.things.find((one) => one.id === lines) : undefined;
  const live = Boolean(link.address) && !link.off && !isOver(link);

  return (
    <>
      <header className={styles.head}>
        <IconButton label={says.links.title} icon={<Icon name="back" />} onClick={back} />
        <div>
          <h1 dir="auto">{nameOf(link)}</h1>
          <p role="status" data-state={state}>
            {(state === 'kept' && link.sort === 'main'
              ? says.links.keptMain
              : says.links.state[state]) || says.links.shows(shown, all)}
          </p>
        </div>
      </header>
      <main className={styles.one} data-view={view}>
        <div className={styles.over}>
          <p className={styles.lead}>{says.links.tap}</p>
          {fresh.length > 0 && (
            <div className={styles.fresh}>
              <p>{says.links.fresh(fresh.length)}</p>
              <Button onClick={() => change(switchThings(page, link, fresh, true))}>
                {says.links.showFresh}
              </Button>
              <Button kind="quiet" onClick={() => change(switchThings(page, link, fresh, false))}>
                {says.links.keepBack}
              </Button>
            </div>
          )}
          <div className={styles.ways}>
            <Tabs
              className={styles.views as string}
              label={says.views}
              value={view}
              onChange={(to) => setView(to as typeof view)}
              items={[
                { id: 'page', says: says.links.page },
                { id: 'list', says: says.links.list },
              ]}
            />
            <fieldset className={styles.start}>
              <legend>{says.links.showLegend}</legend>
              <Button kind="quiet" onClick={() => change(startWith(page, link, 'everything'))}>
                {says.links.starts.everything}
              </Button>
              <Button kind="quiet" onClick={() => change(startWith(page, link, 'nothing'))}>
                {says.links.noneShort}
              </Button>
            </fieldset>
          </div>
        </div>
        <div className={styles.names}>
          <AsList page={page} files={files} link={link} change={change} openLines={setLines} />
        </div>
        <div className={styles.whole}>
          {page.rooms.length > 0 && (
            <Tabs
              label={says.links.page}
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
                key={room}
                page={page}
                room={room}
                files={files}
                link={link}
                width={Math.min(wide - GUTTER, 440)}
                change={change}
                openLines={setLines}
              />
            )}
          </div>
        </div>
      </main>
      <nav className={styles.acts} aria-label={says.links.about}>
        <IconButton
          word
          label={says.links.copy}
          icon={<Icon name="copy" />}
          disabled={!link.address}
          onClick={() => void copyText(link.address)}
        />
        <IconButton
          word
          label={says.links.send}
          icon={<Icon name="send" />}
          disabled={!link.address}
          onClick={() => void sendLink(link.address, page.name)}
        />
        <IconButton
          word
          label={says.links.codeShort}
          icon={<Icon name="code" />}
          disabled={!link.address}
          onClick={code}
        />
        <IconButton
          word
          label={says.links.seeShort}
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
          label={says.links.more}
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
                label={says.links.lineNames[line.fact ?? ''] ?? (line.name || says.links.noName)}
                checked={isOn(line.key)}
                onChange={(event) =>
                  change(switchLine(page, link, inside, line.key, event.target.checked))
                }
              />
            ))}
          </div>
        )}
      </Drawer>
      <Drawer open={about} onClose={() => setAbout(false)} title={says.links.about}>
        <About id={id} link={link} gone={back} close={() => setAbout(false)} />
      </Drawer>
    </>
  );
}
