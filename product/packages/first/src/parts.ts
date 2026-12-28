import type { Band, Json, Look, Thing } from '@hrizzup/page';
import { fillsRows } from '@hrizzup/page';
import type { Card } from '@hrizzup/shelf';
import type { Chance } from './chance.ts';
import {
  type Asked,
  type Chosen,
  choose,
  halfOf,
  level,
  type Place,
  type Source,
  suitOf,
} from './elements.ts';
import type { Photo, Stuff } from './stuff.ts';
import { together } from './stuff.ts';

/**
 * The parts of a website, written by hand: each one band, and how things stand in it. A part looks at what is left of what somebody
 * gave, takes what it needs, or gives nothing when that isn't there. A new part is a new entry here; shapes name them.
 */

export type Bit = {
  is: string;
  fill: { [name: string]: Json };
  look?: { [name: string]: Json };
  span?: Thing['span'];
  tie?: Look['tie'];
  /** An element: filled once its record is there. */
  chosen?: Chosen;
};

/** How much of the window's attention a part takes: 3 fills it, 0 is one line in much air. */
export type Weight = 0 | 1 | 2 | 3;

export type Part = {
  name: string;
  weight: Weight;
  band: Omit<Band, 'id' | 'room'>;
  bits: Bit[];
  /** It brings its own colours from edge to edge. */
  scene?: true;
};

/** A page while it is being made: what is left of what somebody gave, and what stands already. */
export type Making = {
  stuff: Stuff;
  chance: Chance;
  cards: readonly Card[];
  not: ReadonlySet<string>;
  /** The page's letters are made of something: whole sentences would be too much of it. */
  made: boolean;
  /** Meant to be lean: a poster, one thing on one screen. */
  lean: boolean;
  /** How many living things it wants. */
  least: number;
  /** And how many could have something to do on it. */
  able: number;
  /** What they love is kept for an element: no list and no line takes it first. */
  kept: boolean;
  chosen: Chosen[];
  left: {
    photos: Photo[];
    /** Their words: whole, only what comes after the first sentence, or used up. */
    words: 'all' | 'rest' | null;
    loves: boolean;
    /** No words on the page name what they love yet. An element may still hold it, even when the line under their name says it. */
    named: boolean;
    /** The line that says in short who they are. */
    line: boolean;
    link: boolean;
    city: boolean;
  };
  parts: Part[];
};

type Make = (m: Making) => Part | null;

const NAME = { $from: 'name' };
const LOVES = { $from: 'lists/l_loves', as: 'own' };

const title = (text: Json, size: string, more: Partial<Bit> = {}, under?: Json): Bit => ({
  is: 'own/title',
  fill: under === undefined ? { text } : { text, under },
  look: { size },
  ...more,
});
const words = (text: Json, look: Bit['look'] = {}, more: Partial<Bit> = {}): Bit => ({
  is: 'own/words',
  fill: { text },
  look,
  ...more,
});
const picture = (photo: Photo, shape = 'own', more: Partial<Bit> = {}): Bit => ({
  is: 'own/picture',
  fill: { picture: photo.id },
  look: { shape },
  ...more,
});
export const ground = (is: 'accent' | 'ink' | 'paper' | 'second'): Pick<Band, 'ground'> => ({
  ground: { sort: 'plain', is },
});

/** The first photograph that is right for a place, taken from what is left. */
function photo(m: Making, right: (one: Photo) => boolean = () => true): Photo | null {
  const at = m.left.photos.findIndex(right);
  return at < 0 ? null : (m.left.photos.splice(at, 1)[0] ?? null);
}
const sum = (some: readonly Photo[]) => some.reduce((all, one) => all + one.ratio, 0);
const wideOnes = (one: Photo) => one.good && one.ratio >= 1.15;
/** As wide as a page's column by itself; anything smaller would leave a hole beside it. */
const fills = (one: Photo) => one.ratio >= 1.15 && one.wide >= COLUMN;
const COLUMN = 1150;
const small = (one: Photo) => !one.good;
/** It looks best beside something: a small one, or one that stands upright. */
const leans = (one: Photo) => small(one) || one.ratio <= 0.85;

const IN_A_LINE = 4;
/** What they love can stand here as words, one under the other. */
const lists = (m: Making, least = 3) =>
  !m.kept && m.left.loves && m.left.named && m.stuff.loves.length >= least;

/** One thing a person loves can stand alone in large letters; under a club's name it would say only what the name says. */
export const leastLoved = ({ stuff: { answers } }: Making) => (answers.kind === 'person' ? 1 : 2);

/** The line under a name, once on a page: in the title, or under a very large one in larger words. */
function line(m: Making): Json | undefined {
  if (!m.left.line) return undefined;
  if (!m.stuff.answers.line?.trim()) {
    // it names what they love: nothing on the page says that twice, and a long list is for itself
    if (m.kept || !m.left.loves || m.stuff.loves.length > IN_A_LINE) return undefined;
    // an element or a list has more use for them than a line under the name
    if (m.stuff.loves.length > 1 && m.chance.next() < 0.5) return undefined;
    m.left.named = false;
    m.left.loves = false;
  }
  m.left.line = false;
  return { $from: 'line' };
}
function lead(m: Making): Bit[] {
  const text = line(m);
  return text === undefined ? [] : [words(text, { as: 'lead' })];
}
function city(m: Making): Bit[] {
  if (!m.left.city) return [];
  m.left.city = false;
  return [words({ $from: 'facts/place/words' }, { size: 'small' })];
}

function element(m: Making, asked: Asked): Bit | null {
  const chosen = choose(asked, m.stuff, m.left.photos, m.cards, m, m.chance);
  if (!chosen) return null;
  m.chosen.push(chosen);
  if (chosen.source === 'photos')
    m.left.photos = m.left.photos.filter((one) => !chosen.photos.includes(one));
  if (chosen.source === 'words') m.left.words = null;
  if (chosen.source === 'loves') m.left.loves = false;
  return { is: chosen.card.key, fill: {}, chosen };
}

/** What an element is filled from: theirs first, in an order of its own each time. */
const sources = (m: Making): Source[] => [
  ...m.chance.mixed<Source>([
    ...(m.left.loves ? (['loves'] as const) : []),
    ...(m.left.words === 'all' ? (['words'] as const) : []),
    // one or two photographs are worth more by themselves
    ...(m.left.photos.length >= 3 || m.chance.next() < 0.3 ? (['photos'] as const) : []),
  ]),
  'open',
];

/** Whether a sentence can stand as large as a title: never in made letters, and a loss is never shouted. */
const shouts = (m: Making, text: string, most: number) =>
  !m.made && !m.stuff.grave && text.length <= most;

/** Their own words, while no part has them. What a giver says stands in the parts for that, with the giver's name. */
const firstWords = (m: Making) =>
  m.left.words === 'all' && !m.stuff.answers.gift ? m.stuff.words : undefined;
const giverSays = ({ left, stuff: { answers } }: Making): string | undefined =>
  answers.words
    ? left.words === 'all'
      ? answers.words.trim()
      : undefined
    : answers.gift?.words?.trim();
const longestIn = (text: string) => Math.max(...text.split(/\s+/).map((word) => word.length));

/** What comes after their first sentence is theirs too: never in small letters while it is short. */
const rest = (text: string): Bit =>
  text.length <= 260 ? words(text, { as: 'lead' }) : words(text, { size: 'big' });

/** Their words as one column, with a headline of their own when they have one. */
function told(m: Making): Bit[] | null {
  const said = m.stuff.words;
  if (!said || !m.left.words || m.stuff.answers.gift) return null;
  if (m.left.words === 'rest') {
    m.left.words = null;
    return [rest(said.rest)];
  }
  if (said.all.length > 420) return null;
  m.left.words = null;
  return said.rest && !said.lines && shouts(m, said.first, 90)
    ? [title(said.first, 'normal'), rest(said.rest)]
    : [words(said.all, { as: said.all.length <= 200 && !said.lines ? 'lead' : 'plain' })];
}
function loves(m: Making): Bit[] | null {
  if (!lists(m)) return null;
  m.left.loves = false;
  return [title(m.stuff.called, 'normal'), list('lines')];
}
/** What may stand beside an element. */
function beside(m: Making, card: Card): Bit[] | null {
  const right = (one: Photo) => leans(one) && level(card, one);
  const one = m.chance.next() < 0.5 ? photo(m, right) : null;
  if (one) return [picture(one)];
  // a poem has a place of its own, never a corner beside something larger
  const says = (m.stuff.words?.lines ? null : told(m)) ?? loves(m);
  if (says) return says;
  const other = photo(m, right);
  return other && [picture(other)];
}
const list = (as: string, size = 'normal'): Bit => ({
  is: 'own/list',
  fill: { items: LOVES },
  look: { as, size },
});
/** A short list of short names is worth large letters. */
const large = ({ stuff: { loves } }: Making) =>
  list('lines', loves.length <= 7 && loves.every((one) => one.length <= 28) ? 'big' : 'normal');
/** So are few words that stand alone. */
const opening = (text: string): Bit =>
  words(text, { as: 'lead', size: text.length <= 130 ? 'big' : 'normal' });

function end(m: Making, on?: 'ink' | 'accent' | 'second'): Part | null {
  const { link } = m.stuff;
  if (!link || !m.left.link) return null;
  m.left.link = false;
  m.left.city = Boolean(m.stuff.city);
  return {
    name: on ? 'end.ground' : 'end.plain',
    weight: 1,
    band: { way: 'side', air: 'normal', ...(on ? ground(on) : {}) },
    bits: [
      title(NAME, 'normal'),
      { is: 'own/link', fill: { to: link.to, says: link.says }, look: { as: 'button' } },
      ...city(m),
    ],
  };
}

export const PARTS = {
  // The name, large: what somebody sees first

  /** As big as it goes, from the left edge. */
  'name.huge': (m) => ({
    name: 'name.huge',
    weight: 3,
    band: { way: 'one', air: 'close' },
    bits: [title(NAME, 'huge'), ...lead(m), ...city(m)],
  }),
  /** The name on a whole window of one colour. */
  'name.window': (m) => ({
    name: 'name.window',
    weight: 3,
    band: { way: 'full', ...ground(m.chance.one(['accent', 'ink', 'second']) ?? 'accent') },
    bits: [title(NAME, 'huge'), ...lead(m), ...city(m)],
  }),
  /** A photograph across the window, the name on it. */
  'name.photo': (m) => {
    const one = photo(m, wideOnes);
    return (
      one && {
        name: 'name.photo',
        weight: 3,
        band: { way: 'full' },
        scene: true,
        bits: [picture(one), title(NAME, 'big', {}, line(m)), ...city(m)],
      }
    );
  },
  /** The name beside a photograph twice its width, or as wide as itself when the photograph is small. */
  'name.beside': (m) => {
    const one = photo(m, (some) => some.good && some.ratio <= 1.6) ?? photo(m, small);
    if (!one) return null;
    const { name } = m.stuff.answers;
    // as large as the page's own width allows it beside the photograph
    const size = name.length <= 28 ? 'huge' : 'big';
    const says = title(NAME, size, {}, line(m));
    const shows = picture(one, 'own', one.good ? { span: 2 } : {});
    const first = m.chance.next() < 0.5;
    return {
      name: 'name.beside',
      weight: 3,
      band: { way: 'side', air: 'normal', ...(one.good ? { wide: 3 as const } : {}) },
      bits: first ? [shows, says, ...city(m)] : [says, ...city(m), shows],
    };
  },
  /** Their first sentence is the headline, and the name stands small above it. */
  'name.sentence': (m) => {
    const said = firstWords(m);
    if (!said || said.lines || !shouts(m, said.first, 90) || said.first.length < 12) return null;
    m.left.words = said.rest ? 'rest' : null;
    return {
      name: 'name.sentence',
      weight: 3,
      band: { way: 'one', air: 'normal' },
      bits: [title(NAME, 'small', {}, undefined), title(said.first, 'big'), ...city(m)],
    };
  },
  /** An element that carries the name itself, across the window. */
  'name.sign': (m) => {
    const one = element(m, {
      place: 'window',
      from: [
        ...(m.left.photos.length >= 3 ? (['photos'] as const) : []),
        ...(m.left.loves ? (['loves'] as const) : []),
        'open',
      ],
      named: true,
    });
    const large = one?.chosen && suitOf(one.chosen.card);
    if (large?.place) m.left.city = false;
    return (
      one && {
        // where it stands as large as a title, no title says it again
        name: large?.opens ? 'name.large' : 'name.sign',
        weight: 3,
        band: { way: 'one', air: 'close', edge: 'window' },
        scene: true,
        bits: [one],
      }
    );
  },
  /** The name with something alive beside it, filled with their own things. */
  'name.thing': (m) => {
    const one = element(m, { place: 'half', from: sources(m) });
    if (!one?.chosen) return null;
    const { name } = m.stuff.answers;
    const wide = halfOf(one.chosen.card) === 2;
    if (wide) one.span = 2;
    // beside something wide its column is narrow: there it is as large as that column takes
    const size = wide ? 'huge' : longestIn(name) > 9 ? 'normal' : 'big';
    const says = [title(NAME, size, {}, line(m)), ...city(m)];
    return {
      name: 'name.thing',
      weight: 2,
      band: { way: 'side', air: 'normal', ...(wide ? { wide: 3 as const } : {}) },
      bits: m.chance.next() < 0.3 ? [one, ...says] : [...says, one],
    };
  },
  /** The name beside what they love, as in the front of a book. */
  'name.index': (m) => {
    if (!lists(m)) return null;
    m.left.loves = false;
    m.left.line = false;
    return {
      name: 'name.index',
      weight: 2,
      band: { way: 'side', wide: 2, air: 'normal' },
      bits: [
        title(NAME, longestIn(m.stuff.answers.name) > 9 ? 'normal' : 'big'),
        ...city(m),
        large(m),
      ],
    };
  },
  /** Photographs in a row from edge to edge, the name under them. */
  'name.under': (m) => {
    // as many as fill one row of a laptop's window
    const some: Photo[] = [];
    for (const one of m.left.photos) {
      if (one.good && sum(some) + one.ratio <= 4.1) some.push(one);
    }
    if (some.length < 2 || sum(some) < 2.6) return null;
    m.left.photos = m.left.photos.filter((one) => !some.includes(one));
    return {
      name: 'name.under',
      weight: 3,
      band: { way: 'strip', air: 'close', edge: 'window' },
      scene: true,
      bits: some.map((one) => picture(one)),
    };
  },
  /** The name in ordinary size, under something that already filled the window. Where that said it, who they are and where. */
  'name.plain': (m) => {
    const band = { way: 'one', air: 'normal' } as const;
    if (!m.parts.some((one) => one.name === 'name.large'))
      return {
        name: 'name.plain',
        weight: 1,
        band,
        bits: [title(NAME, 'big', {}, line(m)), ...city(m)],
      };
    const says = lead(m);
    const all = says.length > 0 ? says : (told(m) ?? []);
    if (all.length > 0) return { name: 'words.after', weight: 1, band, bits: [...all, ...city(m)] };
    // somebody who gave no words says where they are, as large as a line
    if (!m.left.city) return null;
    m.left.city = false;
    const where = words({ $from: 'facts/place/words' }, { as: 'lead' });
    return { name: 'words.after', weight: 1, band, bits: [where] };
  },
  /** The same with a photograph beside it, when there is one that wants company. */
  'name.aside': (m) => {
    const one = photo(m, leans);
    if (!one) return null;
    const { name } = m.stuff.answers;
    // where the page opens with it, it is as large as it goes
    const size =
      m.parts.length === 0 && name.length <= 28 ? 'huge' : longestIn(name) > 9 ? 'normal' : 'big';
    const says = [title(NAME, size, {}, line(m)), ...city(m)];
    return {
      name: 'name.aside',
      weight: 1,
      band: { way: 'side', air: 'normal' },
      bits: m.chance.next() < 0.5 ? [picture(one), ...says] : [...says, picture(one)],
    };
  },
  /** A photograph on one side, the name and what they love on the other. */
  'name.album': (m) => {
    if (!lists(m, 2)) return null;
    const one = photo(m, leans) ?? photo(m);
    if (!one) return null;
    m.left.loves = false;
    m.left.line = false;
    return {
      name: 'name.album',
      weight: 2,
      band: { way: 'side', air: 'normal' },
      bits: [
        picture(one),
        title(NAME, longestIn(m.stuff.answers.name) > 9 ? 'normal' : 'big'),
        ...city(m),
        list('lines'),
      ],
    };
  },
  /** Small, in the corner of a page that begins with something else. */
  'name.small': (m) => ({
    name: 'name.small',
    weight: 0,
    band: { way: 'one', air: 'close' },
    bits: [title(NAME, 'normal', {}, line(m)), ...city(m)],
  }),
  /** The beginning of a letter: who it is to, and what the giver says, by hand. */
  'gift.letter': (m) => {
    const { gift } = m.stuff.answers;
    const text = giverSays(m);
    if (!gift || !text) return null;
    m.left.words = null;
    return {
      name: 'gift.letter',
      weight: m.parts.length > 0 ? 2 : 3,
      band: { way: 'one', air: 'far' },
      bits: [
        title(NAME, 'huge'),
        words(text, { as: 'lead' }),
        words(gift.from, { as: 'hand', size: 'big' }),
      ],
    };
  },
  /** The giver's words over the photograph they chose. */
  'gift.beside': (m) => {
    const { gift } = m.stuff.answers;
    const text = giverSays(m);
    if (!gift || !text) return null;
    const one = photo(m);
    if (!one) return null;
    m.left.words = null;
    return {
      name: 'gift.beside',
      weight: m.parts.length > 0 ? 2 : 3,
      band: { way: 'side', air: 'normal' },
      bits: [
        picture(one),
        title(NAME, 'big'),
        words(text, { as: 'lead' }),
        words(gift.from, { as: 'hand', size: 'big' }),
      ],
    };
  },
  /** The giver's first sentence is the headline; the name of whoever gets it stands small above. */
  'gift.headline': (m) => {
    const { gift } = m.stuff.answers;
    const said = m.left.words === 'all' ? m.stuff.words : undefined;
    if (!gift || !said || said.lines || !shouts(m, said.first, 90)) return null;
    m.left.words = null;
    return {
      name: 'gift.headline',
      weight: 3,
      band: { way: 'one', air: 'normal' },
      bits: [
        title(NAME, 'small'),
        title(said.first, 'big'),
        ...(said.rest ? [words(said.rest, { as: 'lead' })] : []),
        words(gift.from, { as: 'hand', size: 'big' }),
      ],
    };
  },

  // Their words

  /** In much air, larger than ordinary. */
  'words.lead': (m) => {
    const said = firstWords(m);
    if (!said || said.lines || said.first.length > 260) return null;
    m.left.words = null;
    return {
      name: 'words.lead',
      weight: 0,
      band: { way: 'one', air: 'far' },
      bits: [opening(said.first), ...(said.rest ? [rest(said.rest)] : [])],
    };
  },
  /** The first sentence on the left, the rest beside it. */
  'words.split': (m) => {
    const said = firstWords(m);
    if (!said?.rest || said.lines || !shouts(m, said.first, 90)) return null;
    m.left.words = null;
    return {
      name: 'words.split',
      weight: 1,
      band: { way: 'side', air: 'far' },
      bits: [
        title(
          said.first,
          said.first.length <= 60 && longestIn(said.first) <= 11 ? 'big' : 'normal',
        ),
        rest(said.rest),
      ],
    };
  },
  /** One sentence as large as a title, on a ground of its own. */
  'words.shout': (m) => {
    const said = firstWords(m);
    if (!said || said.lines || !shouts(m, said.first, 80) || said.first.length < 8) return null;
    m.left.words = null;
    return {
      name: 'words.shout',
      weight: 2,
      band: { way: 'one', air: 'far', ...ground(m.chance.one(['accent', 'ink']) ?? 'ink') },
      bits: [title(said.first, 'big'), ...(said.rest ? [rest(said.rest)] : [])],
    };
  },
  /** By hand, on paper. */
  'words.hand': (m) => {
    const said = firstWords(m);
    // where somebody is looking for work, every letter has to be read at once
    if (!said || said.all.length > 240 || m.stuff.wants.has('work')) return null;
    m.left.words = null;
    return {
      name: 'words.hand',
      weight: 1,
      band: { way: 'one', air: 'far', ...ground('paper') },
      bits: [words(said.all, { as: 'hand', size: 'big' })],
    };
  },
  /** Beside a photograph. */
  'words.photo': (m) => {
    const said = firstWords(m);
    if (!said) return null;
    const one = photo(m, (some) => some.good || m.left.photos.length === 1);
    if (!one) return null;
    m.left.words = null;
    const says = words(said.all, { as: said.all.length <= 220 && !said.lines ? 'lead' : 'plain' });
    return {
      name: 'words.photo',
      weight: 1,
      band: { way: 'side', air: 'normal' },
      bits: m.chance.next() < 0.5 ? [picture(one), says] : [says, picture(one)],
    };
  },
  /** As they are, in the lines they were written in. */
  'words.plain': (m) => {
    const said = m.stuff.words;
    if (!said || !m.left.words || m.stuff.answers.gift) return null;
    const text = m.left.words === 'all' ? said.all : said.rest;
    if (!text) return null;
    m.left.words = null;
    return {
      name: 'words.plain',
      weight: 0,
      band: { way: 'one', air: 'far' },
      bits: [
        text.length <= 160 && !said.lines
          ? opening(text)
          : words(text, { size: text.length <= 500 ? 'big' : 'normal' }),
      ],
    };
  },

  // What they love

  /** One large sentence on a ground of its own. */
  'loves.sentence': (m) => {
    if (!lists(m, leastLoved(m))) return null;
    const text = together(m.stuff.loves);
    if (!shouts(m, text, 100)) return null;
    m.left.loves = false;
    if (text === m.stuff.line) m.left.line = false;
    return {
      name: 'loves.sentence',
      weight: 2,
      band: {
        way: 'one',
        air: 'far',
        ...ground(m.chance.one(['ink', 'second', 'accent']) ?? 'ink'),
      },
      bits: [title(text, 'big')],
    };
  },
  /** A plain list beside its name. */
  'loves.list': (m) => {
    if (!lists(m)) return null;
    m.left.loves = false;
    return {
      name: 'loves.list',
      weight: 1,
      band: { way: 'side', air: 'normal' },
      bits: [title(m.stuff.called, 'normal'), large(m)],
    };
  },

  // Their photographs

  /** One across the whole window, and nothing on it. */
  'photos.window': (m) => {
    const one = photo(m, wideOnes);
    return (
      one && {
        name: 'photos.window',
        weight: 3,
        band: { way: 'full' },
        scene: true,
        bits: [picture(one)],
      }
    );
  },
  /** Two beside each other, in the widths that make them most nearly as tall as each other. */
  'photos.pair': (m) => {
    const good = m.left.photos.filter((one) => one.good);
    const [one] = good;
    if (!one || good.length < 2) return null;
    const pairs = good.slice(1, 5).flatMap((two) =>
      (
        [
          [2, 1],
          [1, 2],
          [1, 1],
        ] as const
      ).map(([a, b]) => {
        const [x, y] = [a / one.ratio, b / two.ratio];
        // two alike beside each other are only as good as two that differ when they end together
        return { two, a, b, off: Math.abs(x - y) / Math.max(x, y) + (a === b ? 0.12 : 0) };
      }),
    );
    const { two, a, b } = pairs.reduce((best, next) => (next.off < best.off ? next : best));
    m.left.photos = m.left.photos.filter((some) => some !== one && some !== two);
    return {
      name: 'photos.pair',
      weight: 2,
      band: { way: 'side', air: 'normal', ...(a === b ? {} : { wide: 3 as const }) },
      bits: [
        picture(one, 'own', a === 2 ? { span: 2 } : {}),
        picture(two, 'own', b === 2 ? { span: 2 } : {}),
      ],
    };
  },
  /** All that are left, in rows as wide as the window. */
  'photos.rows': (m) => {
    // as many as fill the last row too
    const some = [...m.left.photos];
    while (some.length >= 3 && !fillsRows(some.map((one) => one.ratio))) some.pop();
    if (some.length < 3) return null;
    m.left.photos = m.left.photos.filter((one) => !some.includes(one));
    return {
      name: 'photos.rows',
      weight: 2,
      band: { way: 'strip', air: 'normal' },
      bits: some.map((one) => picture(one)),
    };
  },
  /** One, as wide as the page. */
  'photos.one': (m) => {
    const one = photo(m, fills);
    return (
      one && {
        name: 'photos.one',
        weight: 2,
        band: { way: 'one', air: 'normal' },
        bits: [picture(one)],
      }
    );
  },
  /** One beside their words or what they love. A photograph never stands small and alone on a wide page. */
  'photos.beside': (m) => {
    const one = photo(m, leans) ?? photo(m);
    if (!one) return null;
    const says = m.chance.next() < 0.7 ? (told(m) ?? loves(m)) : (loves(m) ?? told(m));
    return (
      says && {
        name: 'photos.beside',
        weight: 1,
        band: { way: 'side', air: 'normal' },
        bits: m.chance.next() < 0.5 ? [picture(one), ...says] : [...says, picture(one)],
      }
    );
  },

  // Elements

  /** Across the window. */
  'thing.window': (m) => {
    const one = element(m, { place: 'window', from: sources(m) });
    return (
      one && {
        name: 'thing.window',
        weight: 3,
        band: { way: 'one', air: 'close', edge: 'window' },
        scene: true,
        bits: [one],
      }
    );
  },
  /** Across the page. */
  'thing.page': (m) => {
    const one = element(m, { place: 'page', from: sources(m) });
    return (
      one && {
        name: 'thing.page',
        weight: 2,
        band: { way: 'one', air: 'normal' },
        bits: [one],
      }
    );
  },
  /** Beside words, a list or a photograph. */
  'thing.beside': (m) => {
    // the element first: what it takes can't stand beside it too
    const one = element(m, { place: 'half', from: sources(m) });
    if (!one) return null;
    const other = one.chosen && beside(m, one.chosen.card);
    if (!other || !one.chosen) return null;
    const wide = halfOf(one.chosen.card) === 2;
    if (wide) one.span = 2;
    return {
      name: 'thing.beside',
      weight: 2,
      band: { way: 'side', air: 'normal', ...(wide ? { wide: 3 as const } : {}) },
      bits: m.chance.next() < 0.5 ? [one, ...other] : [...other, one],
    };
  },
  /** One that asks, or waits for something of theirs: an invitation. */
  'thing.open': (m) => {
    const place = m.chance.one<Place>(['page', 'window']) ?? 'page';
    const one = element(m, { place, from: ['open'] });
    return (
      one && {
        name: 'thing.open',
        weight: place === 'window' ? 3 : 2,
        band:
          place === 'window'
            ? { way: 'one', air: 'close', edge: 'window' }
            : { way: 'one', air: 'normal' },
        ...(place === 'window' ? { scene: true as const } : {}),
        bits: [one],
      }
    );
  },

  // The end

  /** Who it was, where, and where to go from here. */
  'end.plain': (m) => end(m),
  /** The same on a ground of its own. */
  'end.ground': (m) => end(m, m.chance.one(['ink', 'accent', 'second'])),
  /** A photograph that was left, and the way on beside it. */
  'end.photo': (m) => {
    const one = photo(m, leans);
    const last = one && end(m);
    return last && { ...last, name: 'end.photo', bits: [picture(one), ...last.bits] };
  },
} satisfies { [name: string]: Make };

export type PartName = keyof typeof PARTS;
