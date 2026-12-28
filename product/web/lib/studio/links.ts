import { type Link, type Page, parts } from '@hrizzup/page';
import type { LinkRow } from './store.ts';

/**
 * What is new on a page shows on the main link at once and stays off on every private one until it is switched on. `settle` brings a
 * link up to the page as it is now: whatever its owner hasn't seen with this link yet is hidden and named in `fresh`. It runs whenever
 * the owner looks at the links, changes one, or publishes. A new item in a thing is news only where some of that thing's items are off
 * already: who shows a whole list means the list.
 */
export function settle(link: LinkRow, page: Page): LinkRow {
  const all = parts(page);
  const here = new Set(all);
  const known = new Set(link.known);
  const old = link.shows.hide;
  const isNews = (id: string) =>
    !known.has(id) &&
    link.sort === 'private' &&
    (!id.includes('/') || old.some((one) => one.startsWith(`${id.split('/')[0]}/`)));
  const news = all.filter(isNews);
  const hide = [...new Set([...old, ...news])];
  return {
    ...link,
    shows: { ...link.shows, hide },
    known: all,
    fresh: [...new Set([...link.fresh, ...news])].filter((id) => here.has(id) && hide.includes(id)),
  };
}

/** The link with what its owner switched. What came to the page unseen since they looked stays hidden. */
export function change(
  link: LinkRow,
  page: Page,
  to: Partial<Pick<Link, 'name' | 'off'>> & {
    hide?: string[];
    rooms?: string[] | null;
    ends?: string | null;
  },
): LinkRow {
  const now = settle(link, page);
  const unseen = now.fresh.filter((id) => !link.fresh.includes(id));
  const hide = to.hide === undefined ? now.shows.hide : [...new Set([...to.hide, ...unseen])];
  const { ends, ...rest } = now;
  const end = to.ends === undefined ? ends : (to.ends ?? undefined);
  return {
    ...rest,
    ...(to.name === undefined ? {} : { name: to.name }),
    ...(to.off === undefined ? {} : { off: to.off }),
    ...(end === undefined ? {} : { ends: end }),
    shows: { hide, rooms: to.rooms === undefined ? now.shows.rooms : to.rooms },
    fresh: now.fresh.filter((id) => hide.includes(id)),
  };
}

/** Whether a link opens now. */
export const isOpen = (link: Pick<Link, 'off' | 'ends'>, now = new Date()): boolean =>
  link.off !== true && (link.ends === undefined || new Date(link.ends) > now);
