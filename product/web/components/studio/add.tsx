'use client';

import {
  bandsOf,
  type Json,
  type Landing,
  type List,
  newId,
  type Op,
  type Thing,
} from '@hrizzup/page';
import { useRef, useState } from 'react';
import { Icon, type IconName } from '@/components/ui/icons.tsx';
import { toast } from '@/components/ui/toast.ts';
import { says } from '@/content/words/studio.ts';
import { linkWords } from '@/content/words/studio-links.ts';
import { make, put } from './acts.ts';
import { type Desk, useDesk } from './desk.ts';
import styles from './drawers.module.css';
import { FromShelf } from './from-shelf.tsx';
import { linksOf } from './links/store.ts';
import { comesDown, sheetOf } from './loose.ts';

type Kind = keyof typeof says.add.kinds;
const KINDS: readonly { id: Kind; icon: IconName }[] = [
  { id: 'photo', icon: 'photo' },
  { id: 'words', icon: 'words' },
  { id: 'title', icon: 'page' },
  { id: 'list', icon: 'list' },
  { id: 'link', icon: 'link' },
  { id: 'song', icon: 'song' },
  { id: 'facts', icon: 'clock' },
  { id: 'day', icon: 'place' },
  { id: 'met', icon: 'person' },
  { id: 'draw', icon: 'draw' },
];

/** What is added lands where one looks: after what is chosen, or below the part in the middle of the screen. */
export function whereLooked(desk: Desk): Landing {
  const { page, chosen, room } = desk;
  if (chosen?.sort === 'thing') {
    const thing = page.things.find((one) => one.id === chosen.id);
    const band = page.bands.find((one) => one.id === thing?.band);
    if (thing && band && band.way !== 'full') {
      return { band: band.id, after: thing.id };
    }
    if (band) return { below: band.id, room };
  }
  if (chosen?.sort === 'band') return { below: chosen.id, room };
  const middle = window.innerHeight / 2;
  const seen = Array.from(
    desk.sheet()?.querySelectorAll<HTMLElement>('[data-band]') ?? [],
  ).findLast((node) => node.getBoundingClientRect().top <= middle);
  return { below: seen?.dataset.band ?? bandsOf(page, room).at(-1)?.id ?? null, room };
}

/** Puts something new on the page and brings it into sight, ready to be written. */
export function putNew(desk: Desk, thing: Thing, where: Landing, first: Op[] = []): void {
  if ('band' in where) thing = inLoose(desk, thing, where.band);
  const act = put(desk.draft.page, thing, where);
  desk.step({ ops: [...first, ...act.ops], says: act.says }, { glide: true });
  desk.choose({ sort: 'thing', id: thing.id });
  // Private links keep back what is new. That is said once, where it happens, with the way to change it.
  const links = linksOf(desk.draft.id).now().links ?? [];
  if (links.some((link) => link.sort === 'private' && !link.off)) {
    toast({
      says: linkWords.added,
      act: { says: says.change, do: () => desk.setOpen({ what: 'who', things: [thing.id] }) },
    });
  }
  requestAnimationFrame(() => {
    const node = desk.sheet()?.querySelector(`[data-thing="${thing.id}"]`);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    node?.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
  });
}

/** Something new in a loose part lies on top, in the middle of what is seen of it. */
function inLoose(desk: Desk, thing: Thing, id: string): Thing {
  const band = desk.page.bands.find((one) => one.id === id);
  const node = desk.sheet()?.querySelector<HTMLElement>(`[data-band="${id}"]`);
  const sheet = band?.way === 'free' && node ? sheetOf(node) : null;
  if (!node || !sheet || thing.at) return thing;
  const rect = node.getBoundingClientRect();
  const middle = (Math.max(rect.top, 64) + Math.min(rect.bottom, window.innerHeight - 64)) / 2;
  const facts = desk.files[String((thing.fill as { picture?: string } | undefined)?.picture)];
  const width = rect.width * (sheet.side === 'wide' ? 0.25 : 0.55);
  const height = facts?.wide && facts.tall ? (width / facts.wide) * facts.tall : width * 0.4;
  const top = Math.max(middle - height / 2, rect.top);
  const at = comesDown(sheet, { left: rect.left + (rect.width - width) / 2, top, width, height });
  return { ...thing, at };
}

export function photosAsThing(ids: readonly string[]): Thing {
  return ids.length === 1
    ? make('own/picture', { picture: ids[0] as string })
    : make('own/pictures', { pictures: ids.map((picture) => ({ id: newId('item'), picture })) });
}

export function Add({ at }: { at?: Landing }) {
  const desk = useDesk();
  const { page, setOpen, bring } = desk;
  const chooser = useRef<HTMLInputElement>(null);
  const [wait, setWait] = useState(false);
  // Asked once: once the drawer is gone nobody looks at the same place any more.
  const [where] = useState<Landing>(() => at ?? whereLooked(desk));

  const add = (kind: Kind) => {
    if (kind === 'photo') {
      chooser.current?.click();
      return;
    }
    if (kind === 'draw') {
      setOpen({ what: 'draw', at: where });
      return;
    }
    const first: Op[] = [];
    let thing: Thing;
    switch (kind) {
      case 'words':
        thing = make('own/words', { text: '' });
        break;
      case 'title':
        thing = make('own/title', { text: '' });
        break;
      case 'list': {
        const shown = new Set(JSON.stringify(page.things).match(/lists\/l_\w+/g) ?? []);
        const free = page.lists.find((one) => !shown.has(`lists/${one.id}`));
        const list: List = free ?? {
          id: newId('list'),
          name: '',
          items: [{ id: newId('item'), name: '' }],
        };
        if (!free) first.push({ do: 'add', in: 'lists', one: list });
        thing = make('own/list', {
          title: list.name,
          items: { $from: `lists/${list.id}`, as: 'own' },
        } as Json);
        break;
      }
      case 'link':
        thing = make('own/link', { to: '', says: '' });
        break;
      case 'song':
        thing = make('own/player', { link: '', title: '' });
        break;
      case 'facts':
        thing = make('own/facts');
        break;
      case 'day':
        thing = make('own/day', { day: today(), title: '' });
        break;
      default:
        thing = make('own/met');
    }
    putNew(desk, thing, where, first);
    // Words are written where they stand; whatever needs an answer first asks for it.
    if (kind === 'words' || kind === 'title') {
      setOpen(null);
      requestAnimationFrame(() => {
        const field = desk
          .sheet()
          ?.querySelector<HTMLElement>(`[data-thing="${thing.id}"] [data-field]`);
        field?.dispatchEvent(new CustomEvent('hz-write', { bubbles: true }));
      });
    } else setOpen({ what: 'change' });
  };

  return (
    <>
      <ul className={styles.kinds} aria-busy={wait}>
        {KINDS.map(({ id, icon }) => (
          <li key={id}>
            <button type="button" onClick={() => add(id)}>
              <Icon name={icon} />
              {says.add.kinds[id]}
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className={styles.room} onClick={() => setOpen({ what: 'room' })}>
        {says.add.room}
      </button>
      <FromShelf {...(at ? { at } : {})} />
      <input
        ref={chooser}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={async (event) => {
          const chosen = Array.from(event.target.files ?? []);
          event.target.value = '';
          if (chosen.length === 0) return;
          setWait(true);
          const brought = await bring(chosen);
          setWait(false);
          if (brought.length === 0) return;
          setOpen(null);
          putNew(desk, photosAsThing(brought.map((one) => one.id)), where);
        }}
      />
    </>
  );
}

const today = () => {
  const now = new Date();
  const two = (value: number) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
};
