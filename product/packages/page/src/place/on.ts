import { SHOWN_FACTS } from '../own.ts';
import { partsOf } from '../path.ts';
import { fromsIn, isFrom } from '../resolve.ts';
import type { Json, Page } from '../types.ts';

/**
 * What a link shows. One page has many links, and each holds only switches: what its owner switched on, what they switched off, and
 * what happens to anything that came since. The server, the links screen and its preview all ask here, so they can't disagree.
 *
 * A key names one thing that can be switched, wherever it stands: `r_…`, `b_…` and `t_…` a room, a band, a thing; `facts/phone` a
 * fact; `links/u_1` one of the person's links; `l_x/i_y` an item of a list, in everything filled from that list; `t_x/p_1` an item
 * that is in that thing alone; `met/<id>` somebody met; `gift` who gave the page. Two words more switch something off everywhere,
 * also where it is added later: `prices` and `reach`.
 */
export type Switches = {
  show: readonly string[];
  hide: readonly string[];
  /** What nobody has decided about yet: the main link shows it, a private one keeps it back. */
  news: 'show' | 'hide';
};

/** Every price in every list, and in every element that asks for one. */
export const PRICES = 'prices';
/** Phone, mail and street, and every number, mail or chat to reach somebody by, wherever it is typed (`reach.ts`). */
export const REACH = 'reach';
export const REACHED: readonly string[] = ['facts/phone', 'facts/mail', 'facts/place'];

/** What the parts of a key are made of; the database holds every key to it. */
const CAN_BE_KEY = /^[A-Za-z0-9_-]{1,60}$/;
const rootOf = (key: string) => key.slice(0, key.indexOf('/'));

/** Reads one link's switches once, for many questions about the same page. */
export function switchesOn(link: Switches, page: Page): (key: string) => boolean {
  const show = new Set(link.show);
  const hide = new Set(link.hide);
  // Lists and things somebody has chosen among: an item that came later is theirs to decide about too.
  const chosen = new Set(link.hide.filter((key) => key.includes('/')).map(rootOf));
  const isOn = (key: string): boolean => {
    if (hide.has(key) || (REACHED.includes(key) && hide.has(REACH))) return false;
    if (show.has(key) || key === PRICES || key === REACH) return true;
    if (key === 'gift') return false;
    if (link.news === 'show') return true;
    if (/^[lt]_[^/]+\//.test(key)) return !chosen.has(rootOf(key));
    if (key.startsWith('b_')) return page.things.some((one) => one.band === key && isOn(one.id));
    if (key.startsWith('r_')) return page.bands.some((one) => one.room === key && isOn(one.id));
    return false;
  };
  return isOn;
}

export const isOn = (link: Switches, page: Page, key: string): boolean =>
  switchesOn(link, page)(key);

/** The items in a thing that can be switched one by one, each by its key. */
export function itemsIn(page: Page, fill: Json, thing: string): { key: string; item: Json }[] {
  const found = new Map<string, Json>();
  const walk = (value: Json) => {
    if (isFrom(value)) {
      const [root, id] = partsOf(value.$from);
      if (value.$from === 'facts/links') {
        for (const one of page.facts.links ?? []) found.set(`links/${one.id}`, one);
      } else if (root === 'lists' && partsOf(value.$from).length === 2) {
        const list = page.lists.find((one) => one.id === id);
        for (const one of list?.items ?? []) found.set(`${id}/${one.id}`, one);
      }
    } else if (Array.isArray(value)) {
      for (const one of value) {
        const id = typeof one === 'object' && one !== null && 'id' in one ? one.id : undefined;
        // One with a name no key can hold ("Monday morning") goes and stays with its thing.
        if (typeof id === 'string' && CAN_BE_KEY.test(id)) found.set(`${thing}/${id}`, one);
        else walk(one);
      }
    } else if (typeof value === 'object' && value !== null) Object.values(value).forEach(walk);
  };
  walk(fill);
  return [...found].map(([key, item]) => ({ key, item }));
}

/** The facts a thing needs to stand there, by their keys: `facts/phone` for a "Call me", every one of them for `own/facts`. */
export function factsIn(page: Page, thing: Page['things'][number]): string[] {
  if (thing.is === 'own/facts') {
    return SHOWN_FACTS.filter((fact) => page.facts[fact] !== undefined).map((f) => `facts/${f}`);
  }
  const used = fromsIn(thing.fill)
    .map((from) => partsOf(from.$from))
    .filter(([root, fact]) => root === 'facts' && fact !== undefined && fact !== 'links')
    .map(([, fact]) => `facts/${fact}`);
  return [...new Set(used)];
}

/** Every key there is on a page, but for the people met, who aren't in it. */
export function keysOf(page: Page): string[] {
  const keys = new Set([...page.rooms, ...page.bands, ...page.things].map((one) => one.id));
  for (const fact of Object.keys(page.facts)) if (fact !== 'links') keys.add(`facts/${fact}`);
  for (const one of page.facts.links ?? []) keys.add(`links/${one.id}`);
  for (const list of page.lists) for (const one of list.items) keys.add(`${list.id}/${one.id}`);
  for (const thing of page.things) {
    for (const { key } of itemsIn(page, thing.fill, thing.id)) keys.add(key);
  }
  if (page.gift) keys.add('gift');
  return [...keys];
}

/** Every key of the page that this link doesn't show, the two words among them. */
export function showsOf(link: Switches, page: Page): string[] {
  const isOn = switchesOn(link, page);
  return [PRICES, REACH, ...keysOf(page)].filter((key) => !isOn(key));
}

/** The link after some switches: what goes to one side leaves the other, and what goes to both is off. */
export function switched<L extends Switches>(
  link: L,
  to: { show?: readonly string[]; hide?: readonly string[] },
): L & { show: string[]; hide: string[] } {
  const show = new Set(to.show);
  const hide = new Set(to.hide);
  return {
    ...link,
    show: [...new Set([...link.show, ...show])].filter((key) => !hide.has(key)),
    hide: [...new Set([...link.hide.filter((key) => !show.has(key)), ...hide])],
  };
}
