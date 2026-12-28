import { isAbout, pick } from '@hrizzup/brain';
import type { ElementRecord, Field, Json, Page } from '@hrizzup/page';
import { isFrom } from '@hrizzup/page';
import { type Card, pourInto, recipeOf, type Sort, shorten } from '@hrizzup/shelf';
import type { Chance } from './chance.ts';
import { bareIn, type Fill, type Poured, saysIn, signs } from './says.ts';
import type { Photo, Stuff, Want } from './stuff.ts';
import { SUITS, type Suit } from './suits.ts';

/**
 * Which living things stand on a first page, and what of a person's goes into them. The brain chooses among those that can stand in
 * the place and look meant with what there is; here is only what can.
 */

/** `window`: from edge to edge. `page`: across the page. `half`: beside something else. */
export type Place = 'window' | 'page' | 'half';
/** What it is filled from: their photographs, what they love, what they wrote; or it stands open, and asks. */
export type Source = 'photos' | 'loves' | 'words' | 'open';

export type Chosen = {
  card: Card;
  source: Source;
  /** The recipe it is poured by. */
  as?: string;
  photos: Photo[];
  /** What goes in when it is neither a list nor photographs. */
  said?: Poured;
  why: string;
};
/** What the elements of one page may be together. */
export const MOST = { elements: 5, loud: 2, heavy: 3 } as const;
/** How many may still wait for something of theirs: one, and two where there is hardly more yet than a person's name. */
export const mostOpen = ({ answers, loves, photos, words }: Stuff): number =>
  loves.length > 0 || photos.length > 2 || words || answers.kind !== 'person' ? 1 : 2;
/** How many kinds of things there are that an element could be filled with. */
export const fillers = ({ loves, photos, words }: Stuff): number =>
  [loves.length > 1, photos.length > 3, Boolean(words && words.all.length >= 60)].filter(Boolean)
    .length;

const JOBS: Record<Want, readonly string[]> = {
  work: ['what I make', 'my words'],
  show: ['what I make', 'my pictures'],
  sell: ['what I make', 'right now', 'write to me'],
  meet: ['write to me', 'who I am'],
  tell: ['my words', 'who I am', 'where I am'],
  links: ['doors to my pages'],
  teach: ['my words', 'write to me', 'what I make'],
  play: ['just to play with', 'what I love', 'my music'],
  news: ['right now'],
  write: ['write to me'],
  feast: ['my words', 'write to me', 'what I love'],
  thank: ['my words'],
};

const LOVES: Sort = 'loves';
const nameless = (needs: readonly string[] | undefined) =>
  !needs?.some((need) => need !== 'picture');

export const suitOf = ({ key }: Card): Suit | undefined => SUITS[key];

/** Those of their photographs an element serves well: it shows them whole, and a screen as wide as a television's only lying ones. */
const shownBy = (card: Card, photos: readonly Photo[]): Photo[] => {
  const how = suitOf(card)?.photos;
  if (!how) return [];
  return photos.filter((one) => how === 'whole' || (one.ratio >= 1.25 && one.ratio <= 1.7));
};
/** The way their photographs go in, when they look meant there without a name. */
const byPhotos = (card: Card, many: number) =>
  many >= (suitOf(card)?.least ?? 1)
    ? card.pictures?.find((one) => nameless(one.needs) && many >= (one.least ?? 1))
    : undefined;
/** The way the names of what they love go in, when bare names look meant there and are read whole. */
const byLoves = (card: Card, { loves, wants }: Stuff) => {
  const suit = suitOf(card)?.loves;
  if (!suit || loves.length > (suit.most ?? 60) || suit.not?.some((want) => wants.has(want)))
    return undefined;
  if (loves.some((name) => name.length > (suit.letters ?? 60))) return undefined;
  return card.lists?.find(
    (one) =>
      (!one.sorts || one.sorts.includes(LOVES)) &&
      !one.needs?.some((need) => need !== 'name') &&
      // a single thing they love looks forgotten in a place made for many
      loves.length >= Math.max(one.least ?? 1, 2) &&
      loves.length <= (one.most ?? 60),
  );
};
/** It needs next to nothing, and it does something they asked for, or they asked for nothing. */
const waitsFor = (card: Card, stuff: Stuff): boolean => {
  const open = suitOf(card)?.open;
  const { answers, wants } = stuff;
  return Boolean(
    open?.of.includes(answers.kind) &&
      (wants.size === 0 || open.for.some((want) => wants.has(want))) &&
      bareIn(card.key, stuff) !== null,
  );
};
/** It shows their photographs as large as the page does itself. */
export const showsLarge = (card: Card): boolean => Boolean(suitOf(card)?.opens);
/** On whose page it belongs, whatever goes into it. */
function belongs(card: Card, { answers, loves, grave, worries, wants }: Stuff): boolean {
  const suit = suitOf(card);
  if (!suit?.of.includes(answers.kind)) return false;
  if (suit.for && !suit.for.some((want) => wants.has(want))) return false;
  if ((grave && !suit.still) || (worries && !suit.sober)) return false;
  // what they wrote may name anything ("a museum or a zoo"): only what they love and call themselves says what they are about
  const about = [...loves, answers.line ?? '', answers.name];
  const says = (words: RegExp | undefined) => !words || about.some((one) => words.test(one));
  return (
    says(suit.about) &&
    (answers.kind === 'person' || says(suit.groups)) &&
    isAbout(card.bound, about)
  );
}

/**
 * How many elements have something to do on their page: each thing they gave fills one, and an open one may wait beside them. Where
 * that is none, none stands there: a page that says less is right.
 */
export function able(stuff: Stuff, cards: readonly Card[]): number {
  const mine = cards.filter((card) => !card.waits && !suitOf(card)?.opens && belongs(card, stuff));
  const filled = [
    mine.some((card) => byPhotos(card, shownBy(card, stuff.photos.slice(1)).length)),
    mine.some((card) => byLoves(card, stuff)),
    mine.some((card) => saysIn(card.key, stuff)),
  ].filter(Boolean).length;
  return filled + Math.min(mostOpen(stuff), mine.filter((card) => waitsFor(card, stuff)).length);
}

/** What a page is wide on a laptop, and the columns in it. */
const HALF = 540;
const TWO_THIRDS = 745;
const THIRD = 340;

const tallAt = ({ size = {} }: Card, width: number): number => {
  const { most = 9999, narrow = 0.6, wide = 1.778, turn = 640 } = size;
  const has = Math.min(width, most);
  return has / (has >= turn ? wide : narrow);
};

/** How many columns an element takes beside words: 1 of 2, or 2 of 3; null: there it would be a tower. */
export function halfOf(card: Card): 1 | 2 | null {
  const { page, most = 9999, half, turn = 640 } = card.size ?? {};
  if (page) return null;
  if (half && tallAt(card, HALF) <= 940) return 1;
  return turn <= 640 && most > TWO_THIRDS && tallAt(card, TWO_THIRDS) <= 760 ? 2 : null;
}
/** Whether a photograph beside an element is nearly as tall as it: a small one beside a tall one leaves a hole under it. */
export function level(card: Card, one: Photo): boolean {
  const two = halfOf(card) === 2;
  const [a, b] = [tallAt(card, two ? TWO_THIRDS : HALF), (two ? THIRD : HALF) / one.ratio];
  return Math.min(a, b) / Math.max(a, b) >= 0.68;
}

function stands(card: Card, place: Place): boolean {
  const { page, most, wide = 1.778 } = card.size ?? {};
  if (place === 'half') return halfOf(card) !== null && !suitOf(card)?.across;
  if (place === 'window') return Boolean(page) || (!most && !card.clear && wide > 1.2);
  return !page;
}

export type Asked = {
  place: Place;
  /** In this order; the first that finds something. */
  from: readonly Source[];
  /** It must carry their name itself. */
  named?: boolean;
};

export type Company = { chosen: readonly Chosen[]; not: ReadonlySet<string> };

/** One element for a place, unlike those already on the page. */
export function choose(
  { place, from, named }: Asked,
  stuff: Stuff,
  photos: readonly Photo[],
  cards: readonly Card[],
  { chosen, not }: Company,
  chance: Chance,
): Chosen | null {
  if (chosen.length >= MOST.elements) return null;
  // one of their photographs always stands by itself, as large as it can; what opens the page shows them as large itself
  const spare = !named && photos.length === stuff.photos.length ? photos.slice(1) : photos;
  const loud = chosen.filter((one) => one.card.loud === 'loud').length;
  const heavy = chosen.filter((one) => one.card.heavy).length;
  const open = chosen.filter((one) => one.source === 'open').length;
  const kinds = new Set(chosen.map((one) => one.card.kind));
  const likes = new Set(chosen.map((one) => suitOf(one.card)?.like).filter(Boolean));
  // what stands on one of the three pages never comes again on another
  const right = cards.filter(
    (card) =>
      !card.waits &&
      !not.has(card.key) &&
      !kinds.has(card.kind) &&
      !likes.has(suitOf(card)?.like) &&
      !(card.loud === 'loud' && (stuff.grave || stuff.worries || loud >= MOST.loud)) &&
      !(card.heavy && heavy >= MOST.heavy) &&
      belongs(card, stuff) &&
      stands(card, place) &&
      (named || !suitOf(card)?.opens) &&
      (!named || (signs(stuff.answers.name) && stuff.answers.name.length <= (card.sign ?? 0))),
  );
  const jobs = [...stuff.wants].flatMap((want) => JOBS[want]);
  const { goes, mood } = stuff.answers.told;
  const answers = { ...stuff.answers, told: { goes, mood } } as Parameters<typeof pick>[0];
  for (const source of from) {
    if (source === 'open' && open >= mostOpen(stuff)) continue;
    const holds = (card: Card) => {
      if (source === 'photos') return Boolean(byPhotos(card, shownBy(card, spare).length));
      if (source === 'loves') return Boolean(byLoves(card, stuff));
      if (source === 'words') return Boolean(saysIn(card.key, stuff));
      return waitsFor(card, stuff);
    };
    const some = right.filter(holds);
    const meant = some.filter((card) => card.job?.some((job) => jobs.includes(job)));
    // a big piece made for just this, filled with their own things, is worth more than a small one; not each time, or all pages open alike
    const core = some.filter((card) => card.remix === 'look');
    const best = source !== 'open' && core.length > 0 && chance.next() < 0.75 ? core : some;
    // any of the brain's first few is right; always its very first would put the same one on everybody's page
    const one = chance.one(
      pick(
        answers,
        { cards: best, get: () => undefined },
        { n: source === 'open' ? 9 : 4, seed: chance.letters(12) },
      ),
    );
    const card = some.find((other) => other.key === one?.is);
    if (!card || !one) continue;
    const shown = source === 'photos' ? shownBy(card, spare) : [];
    const recipe =
      source === 'photos'
        ? byPhotos(card, shown.length)
        : source === 'loves'
          ? byLoves(card, stuff)
          : undefined;
    const said = source === 'words' ? saysIn(card.key, stuff) : bareIn(card.key, stuff);
    return {
      card,
      source,
      ...(recipe ? { as: recipe.as } : {}),
      ...(said && (source === 'words' || source === 'open') ? { said } : {}),
      photos: shown.slice(0, named ? opening(shown.length) : share(shown.length, recipe?.most)),
      why: one.why,
    };
  }
  return null;
}

/** With many photographs an element takes half, and the page keeps the others. */
const share = (many: number, most = 12) => Math.min(most, many >= 6 ? Math.ceil(many / 2) : many);

/** What opens a page with their photographs takes all of a few, and more than half of many. */
const opening = (many: number) => (many <= 5 ? many : Math.min(12, Math.ceil(many * 0.6)));

/** What stands in a chosen element: the list or the photographs, and every sign on it that takes a name, a line or a place. */
export function filled(
  one: Chosen,
  record: ElementRecord,
  page: Page,
  chance: Chance,
  line: boolean,
): Fill {
  const recipe = one.as ? recipeOf(record, one.as) : undefined;
  let fill: Fill = {};
  if (recipe && one.source === 'loves') {
    const [group = 'list', name] = recipe.to.split('/');
    const from = { $from: 'lists/l_loves', as: recipe.as };
    fill = { [group]: name === undefined ? from : { [name]: from } };
  } else if (one.said) {
    const { said } = one;
    const id = () => `i_${chance.letters(8)}`;
    const how = 'as' in said ? recipeOf(record, said.as) : undefined;
    if ('fill' in said) fill = said.fill(id);
    else if (how) {
      const lines = said.lines.map((line) => ({ id: id(), ...line }));
      fill = withoutNowhere(pourInto(how, lines) as Json) as Fill;
    }
  } else if (recipe && one.photos.length > 0) {
    const items = one.photos.map((photo) => ({
      id: `i_${chance.letters(8)}`,
      name: '',
      picture: photo.id,
    }));
    fill = pourInto(recipe, items) as Fill;
  }
  // a core element has a field of its own for each thing it says
  if (!record.small)
    for (const [name, field] of Object.entries(record.fill)) {
      if (fill[name] !== undefined || (field.from === 'line' && !line)) continue;
      const says = signFor(field, page, one);
      if (says !== undefined) fill[name] = says;
    }
  const words = record.fill.words;
  if (words?.kind !== 'group') return fill;
  const needed = record.starts.flatMap((one) => one.split('|'));
  const said: Fill = {};
  for (const [name, field] of Object.entries(words.fields)) {
    if (field.from === 'line' && !line) continue;
    const says =
      signFor(field, page, one) ??
      // a sign nobody has words for yet, on something that is unfinished without it, says whose it is
      (needed.includes(`words/${name}`)
        ? signFor({ ...field, from: 'name' }, page, one)
        : undefined);
    if (says !== undefined) said[name] = says;
  }
  if (Object.keys(said).length === 0) return fill;
  const had = fill.words;
  return { ...fill, words: { ...said, ...(isGroup(had) ? had : {}) } };
}

/** A line that leads nowhere has no address, instead of the sign for none that a page would refuse. */
const withoutNowhere = (value: Json): Json => {
  if (Array.isArray(value)) return value.map(withoutNowhere);
  if (typeof value !== 'object' || value === null) return value;
  return Object.fromEntries(
    Object.entries(value).flatMap(([key, one]) =>
      one === '#' ? [] : [[key, withoutNowhere(one)]],
    ),
  );
};

const isGroup = (value: Json | undefined): value is Fill =>
  typeof value === 'object' && value !== null && !Array.isArray(value) && !isFrom(value);

function signFor(field: Field, page: Page, { source }: Chosen): Json | undefined {
  if (field.kind !== 'text' && field.kind !== 'long_text') return undefined;
  const fits = (text: string | undefined) => Boolean(text && text.length <= field.max);
  switch (field.from) {
    case 'name':
      return fits(page.name) && signs(page.name) ? { $from: 'name' } : undefined;
    case 'line':
      return fits(page.line) ? { $from: 'line' } : undefined;
    case 'place':
      return fits(page.facts.place?.words) ? { $from: 'facts/place/words' } : undefined;
    case 'title': {
      const title = source === 'loves' ? page.lists[0]?.name : undefined;
      return title ? shorten(title, field.max) : undefined;
    }
    default:
      return undefined;
  }
}
