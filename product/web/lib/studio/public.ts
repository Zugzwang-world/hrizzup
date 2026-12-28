import { type Files, filesOf, type Page, type Records, type Shown, shown } from '@hrizzup/page';
import type { PublicPageAnswer } from '@/lib/identity/answer.ts';
import type { Standing, Store } from './store.ts';

/**
 * The one place where a published page becomes what somebody else may see (docs/design/studio-links.md, rule 4): everything a visitor, a
 * machine, a photograph or a sheet of paper gets is made from its answer. Nothing a link hides is in it, not even that something is
 * hidden; the version, the switches and the dates never leave this file, nor, on a private link, whose page it is.
 */
export type Public = {
  page: Shown;
  /** The room the address names; `''` is the front page. */
  room: string;
  files: Files;
  /** Where the page's own addresses begin: `/mali`, `/link/<code>`. */
  base: string;
  sort: 'main' | 'private';
};

type From = { store: Store; shelf: Records };

/** What stands at `/<name>` and `/<name>/<word>`; `other` when that is no page of the studio's, or nothing. */
export async function pageByName(
  { store, shelf }: From,
  name: string,
  word: string | null,
): Promise<(Public & { account: string }) | { other: PublicPageAnswer }> {
  const at = await store.live.at(name, word);
  if ('other' in at) return at;
  const page = shown(at.page, at.link, shelf);
  const room = roomAt(page, word);
  if (room === null) return { other: { found: false, reason: 'no_link' } };
  const { account = '' } = at;
  return { ...seen(at, page, room), base: `/${name}`, sort: 'main', account };
}

/** What a private link is made of: letters and digits, 22 of them. */
const isCode = (code: string) => /^[A-Za-z0-9]{22}$/.test(code);

/**
 * What stands at `/link/<code>`. `closed` is one answer for every reason: a wrong code, one that ended, was renewed, switched off or
 * thrown away, a page that was taken off, or a link that shows nothing. `no-room`: the link is open, and nothing is at this word.
 */
export async function pageByCode(
  { store, shelf }: From,
  code: string,
  word: string | null,
): Promise<Public | 'closed' | 'no-room'> {
  const at = isCode(code) ? await store.live.behind(code) : null;
  if (!at) return 'closed';
  const page = shown(at.page, at.link, shelf);
  if (page.things.length === 0) return 'closed';
  const room = roomAt(page, word);
  if (room === null) return 'no-room';
  return { ...seen(at, page, room), base: `/link/${code}`, sort: 'private' };
}

/**
 * Every address a page has under its name: its front page and each room, by its own word and by the one its main link gives it, hidden
 * ones too. Only to clear and draw what stands there (`redraw.ts`), never for an answer.
 */
export async function addressesOf({ store, shelf }: From, name: string): Promise<string[]> {
  const at = await store.live.at(name, null);
  const rooms = 'other' in at ? [] : [...at.page.rooms, ...shown(at.page, at.link, shelf).rooms];
  return [...new Set([`/${name}`, ...rooms.map(({ word }) => `/${name}/${word}`)])];
}

const roomAt = (page: Page, word: string | null): string | null =>
  word === null ? '' : (page.rooms.find((one) => one.word === word)?.id ?? null);

const seen = ({ files }: Standing, page: Shown, room: string) => ({
  page,
  room,
  files: Object.fromEntries(filesOf(page).flatMap((id) => (files[id] ? [[id, files[id]]] : []))),
});
