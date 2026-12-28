import {
  factsIn,
  itemsIn,
  type Json,
  type Page,
  PRICES,
  REACH,
  REACHED,
  reading,
  type Switches,
  switched,
  switchesOn,
  type Thing,
  thingsOf,
} from '@hrizzup/page';

/** What the links screen's switches do, on top of the one rule for what a link shows (`isOn` in `@hrizzup/page`). */

/** Only what was just switched, so two phones at once never undo each other. */
export type Turned = { show: string[]; hide: string[] };

/** Something inside a thing that can be switched by itself. One from a list goes from everywhere the list stands. */
export type Line = { key: string; name: string; fact?: string };

const nameOf = (line: Json): string => {
  if (typeof line !== 'object' || line === null || Array.isArray(line)) return '';
  for (const key of ['name', 'says', 'title', 'text', 'day']) {
    const value = line[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return '';
};

/** The lines inside a thing: a list's rows, a row of photos, links, facts. */
export function linesOf(page: Page, thing: Thing): Line[] {
  if (thing.is === 'own/facts') {
    const keys = factsIn(page, thing);
    return keys.length > 1
      ? keys.map((key) => ({ key, name: '', fact: key.slice('facts/'.length) }))
      : [];
  }
  return itemsIn(page, thing.fill, thing.id).map(({ key, item }) => ({ key, name: nameOf(item) }));
}

export type Seen = {
  isOn: (key: string) => boolean;
  /** Whether a link shows a thing at all, its part of the page and what stands in it included. */
  thing: (thing: Thing) => boolean;
};

/** One link's view of a page, read once for a whole screen. */
export function seenBy(page: Page, link: Switches): Seen {
  const isOn = switchesOn(link, page);
  const bands = new Map(page.bands.map((band) => [band.id, !band.hidden && isOn(band.id)]));
  return {
    isOn,
    thing: (thing) => {
      if (thing.hidden || !bands.get(thing.band) || !isOn(thing.id)) return false;
      const lines = linesOf(page, thing);
      return lines.length === 0 || lines.some((line) => isOn(line.key));
    },
  };
}

/** The things nobody has decided about yet: new ones, which a private link keeps back. */
export function freshOn(page: Page, link: Switches): Thing[] {
  if (link.news === 'show') return [];
  const known = new Set([...link.show, ...link.hide]);
  return page.bands
    .filter((band) => !band.hidden && !known.has(band.id))
    .flatMap((band) => thingsOf(page, band.id))
    .filter((thing) => !thing.hidden && !known.has(thing.id));
}

/**
 * Things on or off, as many as you like. A thing in a part that is off brings that part back, with the others off by themselves. What
 * a thing needs to stand there, such as the number of a "Call me", comes with it unless somebody has switched that off before.
 */
export function switchThings(
  page: Page,
  link: Switches,
  ids: readonly string[],
  on: boolean,
): Turned {
  if (!on) return { show: [], hide: [...ids] };
  const { isOn } = seenBy(page, link);
  const all = new Set(ids);
  const show = new Set(ids);
  const hide = new Set<string>();
  for (const band of page.bands) {
    const things = thingsOf(page, band.id);
    if (!link.hide.includes(band.id) || !things.some((one) => all.has(one.id))) continue;
    show.add(band.id);
    for (const one of things) if (!all.has(one.id)) hide.add(one.id);
  }
  for (const thing of page.things) {
    if (!all.has(thing.id)) continue;
    const lines = linesOf(page, thing).map((line) => line.key);
    const facts = factsIn(page, thing);
    for (const key of [...facts, ...lines.filter((one) => one.startsWith('links/'))]) {
      if (!link.hide.includes(key)) show.add(key);
    }
    if (lines.length > 0 && !lines.some((key) => isOn(key) || show.has(key))) {
      for (const key of lines) show.add(key);
    }
  }
  return { show: [...show], hide: [...hide] };
}

/** A whole part of the page. */
export function switchBand(page: Page, link: Switches, id: string, on: boolean): Turned {
  if (!on) return { show: [], hide: [id] };
  const things = thingsOf(page, id).map((one) => one.id);
  const { show } = switchThings(page, link, things, true);
  return { show: [...new Set([id, ...show])], hide: [] };
}

/** One line inside a thing. The last one that goes takes the thing with it; the first that comes brings it back. */
export function switchLine(
  page: Page,
  link: Switches,
  thing: Thing,
  key: string,
  on: boolean,
): Turned {
  const seen = seenBy(page, link);
  const lines = linesOf(page, thing).map((line) => line.key);
  if (!on) {
    const others = lines.filter((one) => one !== key && seen.isOn(one));
    if (others.length === 0) return { show: [], hide: [key, thing.id] };
    // From now on somebody has chosen among these lines, and a private link keeps back what nobody has decided about: the others stay.
    return { show: link.news === 'hide' ? others : [], hide: [key] };
  }
  const show = [key];
  // Its number is wanted here after all: then the word that hides it everywhere gives way to single switches.
  const hide =
    REACHED.includes(key) && link.hide.includes(REACH) ? REACHED.filter((one) => one !== key) : [];
  if (hide.length > 0) show.push(REACH);
  if (seen.thing(thing)) return { show, hide };
  const back = switchThings(page, link, [thing.id], true);
  const others = lines.filter((one) => one !== key && !seen.isOn(one));
  return {
    show: [...new Set([...show, ...back.show.filter((one) => !others.includes(one))])],
    hide: [...new Set([...hide, ...back.hide, ...others])],
  };
}

export type Word = typeof PRICES | typeof REACH;

/** What of this thing one of the two words speaks of: its prices, or the number, mail and street in it. */
function saidBy(page: Page, thing: Thing, word: Word): string[] {
  if (word === REACH) return factsIn(page, thing).filter((key) => REACHED.includes(key));
  return itemsIn(page, thing.fill, thing.id).flatMap(({ key, item }) =>
    typeof item === 'object' && item !== null && 'price' in item && item.price ? [key] : [],
  );
}

/** Whether somebody with this link sees any price, or any way to reach the page's owner. */
export function wordOn(page: Page, link: Switches, word: Word): boolean {
  const seen = seenBy(page, link);
  if (!seen.isOn(word)) return false;
  const saying = page.things.filter((one) => saidBy(page, one, word).length > 0);
  return (
    saying.length === 0 ||
    saying.some((one) => seen.thing(one) && saidBy(page, one, word).some(seen.isOn))
  );
}

/**
 * One of the two words that hide something everywhere. Switched on where nothing on the link says any of it yet, it brings what does:
 * a switch that is on and shows nothing would be a lie.
 */
export function switchWord(page: Page, link: Switches, word: Word, on: boolean): Turned {
  if (!on) return { show: [], hide: [word] };
  let turned: Turned = { show: [word], hide: [] };
  if (wordOn(page, switched(link, turned), word)) return turned;
  for (const thing of page.things) {
    const said = thing.hidden ? [] : saidBy(page, thing, word);
    if (thing.is === 'own/facts') {
      for (const key of said) {
        turned = both(turned, switchLine(page, switched(link, turned), thing, key, true));
      }
    } else if (said.length > 0) {
      turned = both(turned, switchThings(page, switched(link, turned), [thing.id], true));
    }
  }
  return turned;
}

/** Two changes as one: what was said last stands. */
export function both(first: Turned, then: Turned): Turned {
  const { show, hide } = switched({ ...first, news: 'hide' }, then);
  return { show, hide };
}

/** Everything, or nothing, as the start for a link. */
export function startWith(page: Page, link: Switches, what: 'everything' | 'nothing'): Turned {
  const things = page.things.map((one) => one.id);
  if (what === 'nothing') return { show: [], hide: things };
  if (link.news === 'show') return { show: [...link.hide], hide: [] };
  const links = (page.facts.links ?? []).map((one) => `links/${one.id}`);
  const facts = Object.keys(page.facts).filter((fact) => fact !== 'links');
  const all = [...things, ...facts.map((fact) => `facts/${fact}`), ...links];
  return { show: [...new Set([...all, ...link.hide])], hide: [] };
}

/** The page with only what a link shows, for a small picture of it on this screen. What a visitor gets comes from the server. */
export function seenPage(page: Page, link: Switches): Page {
  const seen = seenBy(page, link);
  const { isOn } = seen;
  const things = page.things.filter(seen.thing).map((thing) => ({
    ...thing,
    fill: without(thing.fill, (item) => !isOn(`${thing.id}/${item}`)),
  }));
  const bands = page.bands.filter((band) => things.some((one) => one.band === band.id));
  const { links, ...facts } = page.facts;
  return {
    ...page,
    things,
    bands,
    rooms: page.rooms.filter((room) => bands.some((band) => band.room === room.id)),
    facts: {
      ...Object.fromEntries(Object.entries(facts).filter(([fact]) => isOn(`facts/${fact}`))),
      ...(links ? { links: links.filter((one) => isOn(`links/${one.id}`)) } : {}),
    },
    lists: page.lists.map((list) => ({
      ...list,
      items: list.items
        .filter((item) => isOn(`${list.id}/${item.id}`))
        .map(({ price, ...item }) => (price && isOn(PRICES) ? { ...item, price } : item)),
    })),
  };
}

function without(value: Json, isGone: (item: string) => boolean): Json {
  if (Array.isArray(value)) {
    return value
      .filter((one) => {
        const id = typeof one === 'object' && one !== null && 'id' in one ? one.id : undefined;
        return typeof id !== 'string' || !isGone(id);
      })
      .map((one) => without(one, isGone));
  }
  if (typeof value !== 'object' || value === null) return value;
  return Object.fromEntries(Object.entries(value).map(([key, one]) => [key, without(one, isGone)]));
}

/** How many of the page's things a link shows, of how many. */
export function countOn(page: Page, link: Switches): { shown: number; all: number; lines: number } {
  const all = [...reading(page), ...page.rooms.flatMap((room) => reading(page, room.id))].filter(
    (thing) => !thing.hidden,
  );
  const seen = seenBy(page, link);
  const shown = all.filter(seen.thing);
  // A telephone number that is off is a line of something that shows.
  const lines = shown.flatMap((thing) => linesOf(page, thing)).filter((one) => !seen.isOn(one.key));
  return { shown: shown.length, all: all.length, lines: lines.length };
}
