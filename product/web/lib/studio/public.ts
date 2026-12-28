import { type Files, filesOf, type Page, type Records, shown } from '@hrizzup/page';
import { isOpen } from './links.ts';
import type { Standing, Store } from './store.ts';

/** What a visitor gets, and all of it: nothing here was switched off for this link. */
export type Public = {
  page: Page;
  files: Files;
  /** The room the address names; `''` is the front page. */
  room: string;
  /** The page's own name in its address. */
  name: string;
  sort: 'main' | 'private';
  at: string;
};

/** What stands at `/<name>`, or null: no such page, a room that isn't there, or a closed main link. */
export async function pageByName(
  store: Store,
  shelf: Records,
  name: string,
  word = '',
): Promise<Public | null> {
  return seen(await store.live.byName(name), shelf, word);
}

/** What stands at `/link/<code>`, or null: wrong, ended, renewed or switched off all look the same. */
export async function pageByCode(
  store: Store,
  shelf: Records,
  code: string,
  word = '',
): Promise<Public | null> {
  return seen(await store.links.byCode(code), shelf, word);
}

/** The one place where a published page is turned into what a link shows. */
function seen(standing: Standing | null, shelf: Records, word: string): Public | null {
  if (!standing || !isOpen(standing.link)) return null;
  const { version, link, name } = standing;
  const page = shown(version.page, link, shelf);
  const room = word === '' ? '' : page.rooms.find((one) => one.word === word)?.id;
  if (room === undefined) return null;
  const files = Object.fromEntries(
    filesOf(page).flatMap((id) => (version.files[id] ? [[id, version.files[id]]] : [])),
  );
  return { page, files, room, name, sort: link.sort, at: version.at };
}
