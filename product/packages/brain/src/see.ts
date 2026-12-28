import { cardOf, OWN } from './card.ts';
import { cardFor } from './knowledge/cards.ts';
import { goesOf } from './lexicon.ts';
import type { BandLike, Json, ListLike, PageLike, ShelfLike, ThingLike } from './page.ts';
import type { Card } from './types.ts';
import type { Goes, Mood } from './words.ts';

/** What a pattern can look for on a page. */
export type Sort =
  // Things.
  | 'title'
  | 'words'
  | 'picture'
  | 'pictures'
  | 'cut'
  | 'ink'
  | 'link'
  | 'links'
  | 'listed'
  | 'player'
  | 'sound'
  | 'facts'
  | 'day'
  | 'met'
  | 'element'
  // What the page knows.
  | 'list'
  | 'item'
  | 'hours'
  | 'place'
  | 'phone'
  | 'song'
  | 'love'
  | 'purpose'
  | 'elsewhere'
  | 'line'
  // The page itself.
  | 'band'
  | 'room'
  | 'gift'
  | 'page';

/** What can be true of one of them. */
export type Trait =
  | 'long'
  | 'short'
  | 'many'
  | 'some'
  | 'few'
  | 'first'
  | 'last'
  | 'deep'
  | 'alone'
  | 'together'
  | 'unseen'
  | 'shown'
  | 'priced'
  | 'dated'
  | 'counted'
  | 'pictured'
  | 'linked'
  | 'noted'
  | 'crossed'
  | 'sounding'
  | 'quiet'
  | 'loud'
  | 'wide'
  | 'plain'
  | 'backed'
  | 'dark'
  | 'light'
  | 'samey'
  | 'still'
  | 'person'
  | 'business'
  | 'organisation'
  | 'one'
  | 'side'
  | 'grid'
  | 'strip'
  | 'full'
  | 'free';

/** One thing found: what it is called for an idea's bookkeeping, what it's called for people, what holds. */
export type Found = {
  sort: Sort;
  /** The id in the page: a thing's, a list's, a band's, 'l_…/i_…' for an item; '' for a fact. */
  id: string;
  /** What the person calls it, for the line they read. */
  called: string;
  traits: ReadonlySet<Trait>;
  thing?: ThingLike;
  card?: Card;
  band?: BandLike;
  list?: ListLike;
};

export type Seen = {
  page: PageLike;
  bands: readonly BandLike[];
  things: readonly ThingLike[];
  found: readonly Found[];
  /** What the page is about and how it feels, as a card, so it can be laid beside others. */
  card: Card;
  cards: ReadonlyMap<string, Card>;
};

/** Every piece of text in a fill, pours and ids left out. */
export function textsIn(fill: Json | undefined): string[] {
  if (typeof fill === 'string') return /^[a-z]+_[a-z0-9]{8,}$/.test(fill) ? [] : [fill];
  if (Array.isArray(fill)) return fill.flatMap(textsIn);
  if (fill && typeof fill === 'object') {
    if ('$from' in fill) return [];
    return Object.values(fill).flatMap(textsIn);
  }
  return [];
}

/** The lists a fill is poured from. */
export function poursIn(fill: Json | undefined): string[] {
  if (Array.isArray(fill)) return fill.flatMap(poursIn);
  if (fill && typeof fill === 'object') {
    const from = fill.$from;
    if (typeof from === 'string') return from.startsWith('lists/') ? [from.slice(6)] : [];
    return Object.values(fill).flatMap(poursIn);
  }
  return [];
}

/** The first few words of a text, to say which one is meant. */
export function quote(text: string, most = 28): string {
  const plain = text.replace(/\s+/g, ' ').trim();
  if (plain.length <= most) return plain;
  const cut = plain.slice(0, most);
  return `${cut.slice(0, cut.lastIndexOf(' ') > 8 ? cut.lastIndexOf(' ') : most)}…`;
}

const SORT_OF: Readonly<Record<string, Sort>> = {
  'own/title': 'title',
  'own/words': 'words',
  'own/picture': 'picture',
  'own/pictures': 'pictures',
  'own/cut': 'cut',
  'own/ink': 'ink',
  'own/link': 'link',
  'own/links': 'links',
  'own/list': 'listed',
  'own/player': 'player',
  'own/sound': 'sound',
  'own/facts': 'facts',
  'own/day': 'day',
  'own/met': 'met',
};

const CALLED: Readonly<Partial<Record<Sort, string>>> = {
  title: 'the title',
  words: 'the words',
  picture: 'the picture',
  pictures: 'the pictures',
  cut: 'the cut-out',
  ink: 'the drawing',
  link: 'the link',
  links: 'the links',
  listed: 'the list',
  player: 'the player',
  sound: 'the sound',
  facts: 'the facts',
  day: 'the day',
  met: 'the people you met',
};

/** The card of whatever stands on a page: ours by hand, a shelf record's, or the plainest there is. */
export function cardOfThing(thing: ThingLike, shelf?: ShelfLike): Card {
  const own = OWN[thing.is];
  if (own) return own;
  const known = cardFor(thing.is);
  if (known) return known;
  const record = shelf?.get(thing.is, thing.ver);
  return record ? cardOf(record) : cardOf({ key: thing.is, version: thing.ver });
}

function most<W extends string>(counts: Map<W, number>, n: number): W[] {
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([word]) => word);
}

function listTraits(list: ListLike, shown: boolean): Set<Trait> {
  const on = list.items.length;
  const half = (test: (item: ListLike['items'][number]) => boolean) =>
    on > 0 && list.items.filter(test).length * 2 >= on;
  const traits = new Set<Trait>([
    on >= 8 ? 'many' : on >= 3 ? 'some' : 'few',
    shown ? 'shown' : 'unseen',
  ]);
  if (half((item) => Boolean(item.price))) traits.add('priced');
  if (half((item) => Boolean(item.when))) traits.add('dated');
  if (half((item) => item.count !== undefined)) traits.add('counted');
  if (half((item) => Boolean(item.picture))) traits.add('pictured');
  if (half((item) => Boolean(item.link))) traits.add('linked');
  if (half((item) => Boolean(item.note))) traits.add('noted');
  if (half((item) => Boolean(item.sound))) traits.add('sounding');
  if (list.items.some((item) => item.off)) traits.add('crossed');
  if (traits.size === 2) traits.add('plain');
  return traits;
}

/** Reads a page: what stands on it, what it knows, and what holds of each. Nothing here leaves the page. */
export function see(page: PageLike, shelf?: ShelfLike): Seen {
  const bands = page.bands.filter((band) => !band.hidden);
  const front = bands.filter((band) => band.room === '');
  const order = new Map(bands.map((band, i) => [band.id, i]));
  const things = page.things
    .filter((thing) => !thing.hidden && order.has(thing.band))
    .sort((a, b) => (order.get(a.band) ?? 0) - (order.get(b.band) ?? 0));
  const cards = new Map(things.map((thing) => [thing.id, cardOfThing(thing, shelf)]));
  const found: Found[] = [];

  const poured = new Set(things.flatMap((thing) => poursIn(thing.fill)));
  const inBand = new Map<string, ThingLike[]>();
  for (const thing of things) inBand.set(thing.band, [...(inBand.get(thing.band) ?? []), thing]);

  things.forEach((thing, i) => {
    const card = cards.get(thing.id) as Card;
    const band = bands[order.get(thing.band) ?? 0] as BandLike;
    const at = front.findIndex((one) => one.id === thing.band);
    const letters = textsIn(thing.fill).join(' ').length;
    const with_ = inBand.get(thing.band)?.length ?? 1;
    const traits = new Set<Trait>();
    if (letters >= 280) traits.add('long');
    if (letters > 0 && letters <= 60) traits.add('short');
    if (at === 0) traits.add('first');
    if (at >= 3) traits.add('deep');
    if (i === things.length - 1) traits.add('last');
    traits.add(with_ === 1 ? 'alone' : 'together');
    if (card.loud >= 70) traits.add('loud');
    if (card.loud <= 30) traits.add('quiet');
    if (thing.back) traits.add('backed');
    if (band.edge === 'window' || band.way === 'full') traits.add('wide');
    traits.add(band.way === 'list' ? 'plain' : band.way);
    const text = textsIn(thing.fill)[0];
    const sort = SORT_OF[thing.is] ?? 'element';
    const called =
      sort === 'element'
        ? (shelf?.get(thing.is, thing.ver)?.name ?? 'the piece')
        : text && (sort === 'title' || sort === 'words' || sort === 'link')
          ? `“${quote(text)}”`
          : (CALLED[sort] ?? 'it');
    found.push({ sort, id: thing.id, called, traits, thing, card, band });
  });

  for (const list of page.lists) {
    if (list.items.length === 0) continue;
    const traits = listTraits(list, poured.has(list.id));
    found.push({ sort: 'list', id: list.id, called: list.name, traits, list });
    for (const item of list.items) {
      const of = new Set<Trait>();
      if (item.price) of.add('priced');
      if (item.when) of.add('dated');
      if (item.count !== undefined) of.add('counted');
      if (item.picture) of.add('pictured');
      if (item.link) of.add('linked');
      if (item.note) of.add('noted');
      if (item.sound) of.add('sounding');
      if (item.off) of.add('crossed');
      found.push({
        sort: 'item',
        id: `${list.id}/${item.id}`,
        called: item.name,
        traits: of,
        list,
      });
    }
  }

  const facts = page.facts;
  const fact = (sort: Sort, called: string | undefined, traits: Trait[] = []) => {
    if (called) found.push({ sort, id: '', called, traits: new Set(traits) });
  };
  const factsShown = things.some((thing) => thing.is === 'own/facts');
  const seenOr: Trait = factsShown ? 'shown' : 'unseen';
  if (facts.hours?.week.some((day) => day.length > 0)) fact('hours', 'your hours', [seenOr]);
  fact('place', facts.place?.city ?? facts.place?.words, [seenOr]);
  fact('phone', facts.phone ? 'your number' : undefined, [seenOr]);
  fact('song', facts.song?.title, [things.some((t) => t.is === 'own/player') ? 'shown' : 'unseen']);
  for (const love of facts.loves ?? []) fact('love', love);
  for (const purpose of facts.for ?? []) fact('purpose', purpose);
  if (facts.links?.length) {
    const linksShown = things.some((thing) => thing.is === 'own/links');
    fact('elsewhere', 'your other places', [
      linksShown ? 'shown' : 'unseen',
      facts.links.length >= 4 ? 'many' : 'few',
    ]);
  }
  fact('line', page.line ? `“${quote(page.line)}”` : undefined);

  bands.forEach((band, i) => {
    const inside = inBand.get(band.id) ?? [];
    const traits = new Set<Trait>([
      band.way === 'list' ? 'plain' : band.way,
      inside.length >= 5 ? 'many' : inside.length >= 2 ? 'some' : 'few',
    ]);
    if (i === 0) traits.add('first');
    if (i === bands.length - 1) traits.add('last');
    if (band.edge === 'window') traits.add('wide');
    found.push({ sort: 'band', id: band.id, called: band.title || 'this part', traits, band });
  });
  for (const room of page.rooms) {
    const holds = bands.some((band) => band.room === room.id && inBand.get(band.id)?.length);
    found.push({
      sort: 'room',
      id: room.id,
      called: room.name,
      traits: new Set([holds ? 'shown' : 'unseen']),
    });
  }
  if (page.gift) found.push({ sort: 'gift', id: '', called: page.gift.to, traits: new Set() });

  const card = cardOfPage(page, things, cards);
  const traits = new Set<Trait>([page.kind]);
  if (front.length <= 3) traits.add('short');
  if (front.length >= 8) traits.add('long');
  if (card.dark >= 60) traits.add('dark');
  if (card.dark <= 30) traits.add('light');
  if (card.loud >= 60) traits.add('loud');
  if (card.loud <= 25) traits.add('quiet');
  if (
    front.some(
      (band, i) => i >= 2 && band.way === front[i - 1]?.way && band.way === front[i - 2]?.way,
    )
  ) {
    traits.add('samey');
  }
  const changes =
    page.look.light === 'hour' ||
    things.some(
      (thing) => thing.is === 'own/day' || cards.get(thing.id)?.job.includes('right now'),
    ) ||
    page.lists.some((list) => list.items.some((item) => item.when || item.off));
  if (!changes) traits.add('still');
  found.push({ sort: 'page', id: '', called: page.name, traits });
  return { page, bands, things, found, card, cards };
}

function luminance(hex: string): number {
  const n = Number.parseInt(hex.slice(1), 16);
  if (Number.isNaN(n)) return 0.5;
  return (0.3 * ((n >> 16) & 255) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255)) / 255;
}

function warmth(hex: string): number {
  const n = Number.parseInt(hex.slice(1), 16);
  if (Number.isNaN(n)) return 50;
  return Math.round(50 + (((n >> 16) & 255) - (n & 255)) / 5.1);
}

/** The whole page as one card: what its things are, weighed together. */
export function cardOfPage(
  page: PageLike,
  things: readonly ThingLike[],
  cards: ReadonlyMap<string, Card>,
): Card {
  const goes = new Map<Goes, number>();
  const moods = new Map<Mood, number>();
  const own = goesOf([
    ...(page.facts.loves ?? []),
    ...(page.facts.for ?? []),
    page.line,
    ...page.lists.map((list) => list.name),
  ]);
  own.forEach((word, i) => {
    goes.set(word, 4 - i * 0.5);
  });
  const all = things.map((thing) => cards.get(thing.id)).filter((card) => card !== undefined);
  for (const card of all) {
    for (const word of card.goes) goes.set(word, (goes.get(word) ?? 0) + 1);
    for (const word of card.mood) moods.set(word, (moods.get(word) ?? 0) + 1);
  }
  const mean = (of: (card: Card) => number) =>
    all.length ? Math.round(all.reduce((sum, card) => sum + of(card), 0) / all.length) : 0;
  const ground = page.look.colours[0];
  const night = page.look.light === 'night' ? 25 : page.look.light === 'dusk' ? 10 : 0;
  return {
    id: 'page',
    sort: 'page',
    kind: 'whole page',
    job: [...new Set(all.flatMap((card) => card.job))],
    mood: most(moods, 3),
    goes: most(goes, 4),
    made: [...new Set(all.flatMap((card) => card.made))],
    era: 'today',
    doing: 'to look at',
    colours: [],
    loud: Math.round(0.7 * mean((card) => card.loud) + 0.3 * page.look.dials.loud),
    full: Math.min(100, things.length * 6),
    dark: Math.min(100, Math.round((1 - luminance(ground)) * 100) + night),
    warm: warmth(ground),
    moves: mean((card) => card.moves),
    straight: 100 - page.look.dials.messy,
    takes: [],
    gives: [],
    opens: [],
  };
}
