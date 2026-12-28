import { cardOf, isFar, OWN } from './card.ts';
import { cardFor } from './knowledge/cards.ts';
import { goesOf } from './lexicon.ts';
import type { BandLike, Json, ListLike, PageLike, ShelfLike, ThingLike } from './page.ts';
import { onShelf } from './pour.ts';
import { spotsOf } from './spots.ts';
import type { Ask, Card } from './types.ts';
import type { Goes, Listed, Mood, Word } from './words.ts';

/** What a pattern can look for on a page. */
export const SORTS = [
  // Things.
  'title',
  'words',
  'picture',
  'pictures',
  'cut',
  'ink',
  'link',
  'links',
  'listed',
  'player',
  'sound',
  'facts',
  'day',
  'met',
  'element',
  // A place inside an element that asks its owner something and is still empty.
  'spot',
  // What the page knows. `away` is one of the owner's other places.
  'list',
  'item',
  'hours',
  'place',
  'phone',
  'mail',
  'song',
  'love',
  'purpose',
  'elsewhere',
  'away',
  'line',
  // The page itself.
  'band',
  'room',
  'gift',
  'page',
  // Any thing at all, whatever it is: learnt ways say which by `word`.
  'thing',
] as const;
export type Sort = (typeof SORTS)[number];

/** What can be true of one of them. */
export const TRAITS = [
  // How much, and where it stands.
  ...['long', 'short', 'many', 'some', 'few', 'first', 'last', 'deep', 'alone', 'together'],
  // The very first thing the page shows.
  'starts',
  ...['unseen', 'shown', 'wide', 'plain', 'one', 'side', 'grid', 'strip', 'full', 'free'],
  // On the front page; from another part of life; a list that lies in no piece of the shelf yet.
  ...['front', 'far', 'loose'],
  // What the lines of a list have, or one of them.
  ...['priced', 'dated', 'counted', 'pictured', 'linked', 'noted', 'crossed', 'sounding'],
  ...['placed', 'peopled'],
  ...['missing', 'dearest', 'cheapest'],
  // How it looks and feels.
  ...['quiet', 'loud', 'dark', 'light', 'backed', 'tied', 'big', 'lettered', 'bare', 'lit'],
  // What a text does.
  ...['asking', 'counting', 'quoted', 'said', 'opening'],
  // When.
  ...['past', 'soon', 'next', 'over', 'again', 'early', 'late', 'closed'],
  // The whole page.
  ...['samey', 'still', 'silent', 'wordless', 'faceless', 'roomless', 'new', 'heavy'],
  ...['person', 'business', 'organisation'],
  // Where one of the owner's other places is.
  ...['filmed', 'written', 'coded'],
] as const;
export type Trait = (typeof TRAITS)[number];

/** One thing found: what it is called for an idea's bookkeeping, what it's called for people, what holds. */
export type Found = {
  sort: Sort;
  /** The id in the page: a thing's, a list's, a band's, 'l_…/i_…' for an item; '' for a fact. */
  id: string;
  /** What the person calls it, for the line they read. */
  called: string;
  traits: ReadonlySet<Trait>;
  thing?: ThingLike;
  card?: Card | undefined;
  band?: BandLike;
  list?: ListLike;
  /** What a thing or a list is in a learnt way, and the list a thing holds. */
  word?: Word;
  holds?: ListLike;
  /** What an open place asks, and what an answer would tell. */
  spot?: Ask;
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
export function textsIn(fill: Json | undefined, found: string[] = []): string[] {
  if (typeof fill === 'string') {
    if (!/^[a-z]+_[a-z0-9]{8,}$/.test(fill)) found.push(fill);
  } else if (Array.isArray(fill)) {
    for (const one of fill) textsIn(one, found);
  } else if (fill && typeof fill === 'object' && !('$from' in fill)) {
    for (const one of Object.values(fill)) textsIn(one, found);
  }
  return found;
}

/** The lists a fill is poured from. */
export function poursIn(fill: Json | undefined, found: string[] = []): string[] {
  if (Array.isArray(fill)) {
    for (const one of fill) poursIn(one, found);
  } else if (fill && typeof fill === 'object') {
    const from = fill.$from;
    if (typeof from === 'string') {
      if (from.startsWith('lists/')) found.push(from.slice(6));
    } else {
      for (const one of Object.values(fill)) poursIn(one, found);
    }
  }
  return found;
}

/** What a list is, in one word: what at least half of its lines have. */
export function listedOf({ items }: ListLike): Listed {
  const half = (test: (item: ListLike['items'][number]) => unknown) =>
    items.length > 0 && items.filter(test).length * 2 >= items.length;
  if (half((item) => item.when)) return 'dated';
  if (half((item) => item.price)) return 'priced';
  if (half((item) => item.count !== undefined)) return 'counted';
  if (half((item) => item.sound)) return 'sounding';
  if (half((item) => item.picture)) return 'pictured';
  if (half((item) => item.link)) return 'linked';
  return half((item) => item.note) ? 'noted' : 'plain';
}

/** The first of the page's lists that a thing is filled from. */
export function holdsList(thing: ThingLike, page: PageLike): ListLike | undefined {
  const ids = poursIn(thing.fill).map((path) => path.split('/')[0]);
  return ids.length > 0 ? page.lists.find((list) => ids.includes(list.id)) : undefined;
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
  const record = onShelf(shelf, thing.is, thing.ver);
  return record ? cardOf(record) : cardOf({ key: thing.is, version: thing.ver });
}

/** One plain text field of a fill or a look, when it stands there as it is. */
export function field(of: Json | undefined, name: string): string | undefined {
  if (!of || typeof of !== 'object' || Array.isArray(of)) return undefined;
  const value = of[name];
  return typeof value === 'string' && value !== '' ? value : undefined;
}

const said = (list: ListLike) => [list.name, ...list.items.flatMap((i) => [i.name, i.note ?? ''])];

/** A card that knows one thing only: which parts of life some words belong to. */
function about(texts: readonly string[]): Card | undefined {
  const goes = goesOf(texts);
  return goes.length > 0 ? { ...(OWN['own/words'] as Card), id: 'said', goes } : undefined;
}

function most<W extends string>(counts: Map<W, number>, n: number): W[] {
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([word]) => word);
}

/** What a price is worth, when it is only a number with a sign: enough to know the dearest from the cheapest. */
function worth(price: string | undefined): number | undefined {
  const found = price?.replace(/(\d)[\s.’'](?=\d{3}\b)/g, '$1').match(/\d+(?:[.,]\d{1,2})?/);
  return found ? Number(found[0].replace(',', '.')) : undefined;
}

/** Where a date stands beside today; nothing when it isn't a date, or when nobody said what day it is. */
function whenIs(day: string | undefined, today: string | undefined): Trait[] {
  if (!day || !today || !/^\d{4}-\d{2}-\d{2}/.test(day)) return [];
  const date = day.slice(0, 10);
  const days = Math.round((Date.parse(date) - Date.parse(today)) / 86_400_000);
  if (Number.isNaN(days)) return [];
  if (days >= 0) return days <= 21 ? ['soon'] : [];
  // The same day of the year, give or take three.
  const turn = Math.abs(days) % 365.25;
  const round = -days > 300 && (turn <= 3 || turn >= 362.25);
  return round ? ['past', 'again'] : ['past'];
}

function listTraits(list: ListLike, shown: boolean, today?: string): Set<Trait> {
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
  if (on >= 24) traits.add('heavy');
  const days = list.items.map((item) => whenIs(item.when, today));
  if (days.some((day) => day.includes('past'))) traits.add('past');
  if (days.some((day) => day.includes('soon'))) traits.add('soon');
  const dated = list.items.filter((item) => item.when).length;
  if (dated > 0 && days.filter((day) => day.includes('past')).length === dated) traits.add('over');
  return traits;
}

function itemTraits(list: ListLike, of: ReadonlySet<Trait>, today?: string): Set<Trait>[] {
  const prices = list.items.map((item) => worth(item.price)).filter((one) => one !== undefined);
  const lacking = (has: (item: ListLike['items'][number]) => boolean) =>
    list.items.length >= 3 && list.items.filter((item) => !has(item)).length === 1;
  const onlyOne = {
    picture: of.has('pictured') && lacking((item) => Boolean(item.picture)),
    note: of.has('noted') && lacking((item) => Boolean(item.note)),
  };
  // The first date that is still to come, wherever it stands in the list.
  const ahead = list.items
    .map((item) => item.when)
    .filter((day): day is string => Boolean(day && today && day >= today))
    .sort()[0];
  return list.items.map((item, i) => {
    const traits = new Set<Trait>(whenIs(item.when, today));
    if (ahead && item.when === ahead) traits.add('next');
    if (item.price) traits.add('priced');
    if (item.when) traits.add('dated');
    if (item.count !== undefined) traits.add('counted');
    if (item.count !== undefined && item.count > 0 && item.count <= 6) traits.add('few');
    if (item.picture) traits.add('pictured');
    if (item.link) traits.add('linked');
    if (item.note) traits.add('noted');
    if ((item.note?.length ?? 0) >= 80) traits.add('long');
    if (item.sound) traits.add('sounding');
    if (item.off) traits.add('crossed');
    if (i === 0) traits.add('first');
    if (i > 0 && i === list.items.length - 1) traits.add('last');
    if ((onlyOne.picture && !item.picture) || (onlyOne.note && !item.note)) traits.add('missing');
    const price = worth(item.price);
    if (price !== undefined && prices.length >= 3) {
      if (price === Math.max(...prices)) traits.add('dearest');
      if (price === Math.min(...prices)) traits.add('cheapest');
    }
    return traits;
  });
}

function hoursTraits(hours: NonNullable<PageLike['facts']['hours']>): Trait[] {
  const spans = hours.week.flat();
  const open = hours.week.filter((day) => day.length > 0).length;
  const traits: Trait[] = [];
  if (spans.some(([from]) => from < '08:00' && from >= '03:00')) traits.push('early');
  if (spans.some(([from, to]) => to > '21:30' || to <= from)) traits.push('late');
  if (open <= 3) traits.push('few');
  if (open < 7) traits.push('closed');
  if (hours.note) traits.push('noted');
  return traits;
}

/** What somebody's other place is good for, told by its address alone. */
const PLACES: readonly [Trait, RegExp][] = [
  ['sounding', /spotify|soundcloud|bandcamp|mixcloud|music\.|deezer|tidal|audius/],
  ['filmed', /youtube|youtu\.be|vimeo|tiktok|twitch/],
  ['pictured', /instagram|flickr|pinterest|behance|dribbble|unsplash|500px|vsco/],
  ['priced', /etsy|shop|depop|vinted|gumroad|ebay|bigcartel|square\.site/],
  ['coded', /github|gitlab|codeberg|npmjs|huggingface/],
  ['written', /substack|medium\.com|wordpress|blog|ghost\.io|goodreads|letterboxd|tumblr/],
];
function hostTraits(to: string): Trait[] {
  const host = to.replace(/^https?:\/\//, '').split('/')[0] ?? '';
  return PLACES.filter(([, names]) => names.test(host)).map(([trait]) => trait);
}

function textTraits(text: string): Trait[] {
  const traits: Trait[] = [];
  if (text.length >= 280) traits.push('long');
  if (text.length > 0 && text.length <= 60) traits.push('short');
  if (/\?/.test(text)) traits.push('asking');
  if (/\d/.test(text)) traits.push('counting');
  if (/[“”"«»„]/.test(text)) traits.push('quoted');
  return traits;
}

/**
 * Reads a page: what stands on it, what it knows, and what holds of each. Nothing here leaves the page.
 * `today` ('2027-01-31') lets it see what has passed; without it, nothing has.
 */
export function see(page: PageLike, shelf?: ShelfLike, today?: string): Seen {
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
    const texts = textsIn(thing.fill);
    const with_ = inBand.get(thing.band)?.length ?? 1;
    const traits = new Set<Trait>(textTraits(texts.join(' ')));
    if (at === 0) traits.add('first');
    if (at === 0 && inBand.get(thing.band)?.[0] === thing) traits.add('starts');
    if (at >= 0) traits.add('front');
    if (at >= 3) traits.add('deep');
    if (i === things.length - 1) traits.add('last');
    traits.add(with_ === 1 ? 'alone' : 'together');
    if (card.loud >= 70) traits.add('loud');
    if (card.loud <= 30) traits.add('quiet');
    if (thing.back) traits.add('backed');
    if (band.edge === 'window' || band.way === 'full') traits.add('wide');
    traits.add(band.way === 'list' ? 'plain' : band.way);
    if (thing.does?.open || field(thing.fill, 'to')) traits.add('linked');
    if (thing.tie && thing.tie !== 'bare') traits.add('tied');
    const as = field(thing.look, 'as');
    if (as === 'hand') traits.add('said');
    if (as === 'lead') traits.add('opening');
    if (['big', 'huge'].includes(field(thing.look, 'size') ?? '')) traits.add('big');
    if (['says', 'under', 'why'].some((name) => field(thing.fill, name))) traits.add('noted');
    if (field(thing.fill, 'place')) traits.add('placed');
    if (field(thing.fill, 'people')) traits.add('peopled');
    for (const when of whenIs(field(thing.fill, 'day'), today)) traits.add(when);
    const sort = SORT_OF[thing.is] ?? 'element';
    const text =
      sort === 'day' ? field(thing.fill, 'title') : (field(thing.fill, 'says') ?? texts[0]);
    const called =
      sort === 'element'
        ? `“${onShelf(shelf, thing.is, thing.ver)?.name ?? 'the piece'}”`
        : text && ['title', 'words', 'link', 'day'].includes(sort)
          ? `“${quote(text)}”`
          : (CALLED[sort] ?? 'it');
    const holds = holdsList(thing, page);
    const word = holds ? listedOf(holds) : card.kind;
    found.push({
      ...{ sort, id: thing.id, called, traits, thing, card, band, word },
      ...(holds ? { holds } : {}),
    });
    for (const spot of spotsOf(thing, card, shelf)) {
      const id = `${thing.id}/${spot.at}`;
      found.push({ sort: 'spot', id, called, traits: new Set(), thing, card, band, spot });
    }
  });

  for (const list of page.lists) {
    if (list.items.length === 0) continue;
    const traits = listTraits(list, poured.has(list.id), today);
    const card = about([list.name, ...list.items.map((item) => item.name)]);
    if (things.every((thing) => thing.is === 'own/list' || !poursIn(thing.fill).includes(list.id)))
      traits.add('loose');
    const word = listedOf(list);
    found.push({ sort: 'list', id: list.id, called: list.name, traits, list, card, word });
    itemTraits(list, traits, today).forEach((of, i) => {
      const item = list.items[i];
      if (!item) return;
      const id = `${list.id}/${item.id}`;
      found.push({ sort: 'item', id, called: item.name, traits: of, list, card });
    });
  }

  const facts = page.facts;
  const fact = (
    sort: Sort,
    called: string | undefined,
    traits: Trait[] = [],
    more: { says?: string; id?: string } = {},
  ) => {
    if (!called) return;
    const card = more.says ? about([more.says]) : undefined;
    const id = more.id ?? '';
    found.push({ sort, id, called, traits: new Set(traits), ...(card ? { card } : {}) });
  };
  // What somebody loves and what they come for have no id: they are their own.
  const told = things
    .flatMap((thing) => textsIn(thing.fill))
    .concat(page.lists.flatMap(said), page.line);
  const spoken = told.join(' ').toLowerCase();
  const own = (sort: Sort, word: string) =>
    fact(sort, word, [spoken.includes(word.toLowerCase()) ? 'shown' : 'unseen'], {
      says: word,
      id: `=${word}`,
    });
  const factsShown = things.some((thing) => thing.is === 'own/facts');
  const seenOr: Trait = factsShown ? 'shown' : 'unseen';
  if (facts.hours?.week.some((day) => day.length > 0))
    fact('hours', 'your hours', [seenOr, ...hoursTraits(facts.hours)]);
  fact('place', facts.place?.city ?? facts.place?.words, [seenOr]);
  fact('phone', facts.phone ? 'your number' : undefined, [seenOr]);
  fact('mail', facts.mail ? 'your address for letters' : undefined, [seenOr]);
  fact('song', facts.song?.title, [things.some((t) => t.is === 'own/player') ? 'shown' : 'unseen']);
  for (const love of facts.loves ?? []) own('love', love);
  for (const purpose of facts.for ?? []) own('purpose', purpose);
  if (facts.links?.length) {
    const linksShown = things.some((thing) => thing.is === 'own/links');
    fact('elsewhere', 'your other places', [
      linksShown ? 'shown' : 'unseen',
      facts.links.length >= 4 ? 'many' : 'few',
    ]);
    for (const { id, to, says } of facts.links) fact('away', says, hostTraits(to), { id });
  }
  fact('line', page.line ? `“${quote(page.line, 60)}”` : undefined, textTraits(page.line), {
    says: page.line,
  });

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
  if (page.gift)
    found.push({ sort: 'gift', id: `=${page.gift.to}`, called: page.gift.to, traits: new Set() });

  const card = cardOfPage(page, things, cards);
  const far = new Set(things.filter(({ id }) => isFar(cards.get(id)?.goes ?? [], card.goes)));
  for (const one of found) {
    if (one.thing && far.has(one.thing)) (one.traits as Set<Trait>).add('far');
  }
  const traits = new Set<Trait>([page.kind]);
  if (front.length <= 3) traits.add('short');
  if (front.length >= 8) traits.add('long');
  if (card.dark >= 60) traits.add('dark');
  if (card.dark <= 30) traits.add('light');
  if (card.loud >= 50) traits.add('loud');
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
  const has = (...sorts: Sort[]) => found.some((one) => one.thing && sorts.includes(one.sort));
  if (!has('player', 'sound') && !things.some((t) => cards.get(t.id)?.job.includes('my music')))
    traits.add('silent');
  if (!has('picture', 'pictures', 'cut', 'ink')) traits.add('faceless');
  const written = things.filter((thing) => thing.is === 'own/words');
  if (written.flatMap((thing) => textsIn(thing.fill)).join('').length < 80) traits.add('wordless');
  if (page.rooms.length === 0) traits.add('roomless');
  if (things.length <= 4) traits.add('new');
  if (things.length >= 14) traits.add('many');
  const { look } = page;
  if (look.ground.sort === 'plain') traits.add('bare');
  if (look.letters.way !== 'plain') traits.add('lettered');
  if (look.tie !== 'bare') traits.add('tied');
  if (look.light === 'night' || look.light === 'dusk') traits.add('lit');
  found.push({ sort: 'page', id: '', called: page.name, traits, card });
  return { page, bands, things, found, card, cards };
}

/** What a page is about, main thing first, read from its lists, its facts and what stands on it. */
export function lifeOfPage(page: PageLike, shelf?: ShelfLike): readonly Goes[] {
  const things = page.things.filter((thing) => !thing.hidden);
  const cards = new Map(things.map((thing) => [thing.id, cardOfThing(thing, shelf)]));
  return cardOfPage(page, things, cards).goes;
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
  /** What its things are called on it. */
  names: readonly (string | undefined)[] = page.lists.map((list) => list.name),
  /** Parts of life that count for nothing here, so that they leave no trace, not even a shorter list. */
  without: readonly Goes[] = [],
): Card {
  const goes = new Map<Goes, number>();
  const moods = new Map<Mood, number>();
  const told = [...(page.facts.loves ?? []), ...(page.facts.for ?? []), page.line, ...names];
  goesOf(told, without).forEach((word, i) => {
    goes.set(word, 4 - i * 0.5);
  });
  const all = things.map((thing) => cards.get(thing.id)).filter((card) => card !== undefined);
  for (const card of all) {
    for (const word of card.goes) {
      if (!without.includes(word)) goes.set(word, (goes.get(word) ?? 0) + 1);
    }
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
