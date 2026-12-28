import type { Band, Page, Thing } from '../page.ts';
import type { SaidMove } from '../vocabulary.ts';

/** What a part of the page is there for, told by what stands in it. */
export type Role = 'hello' | 'pictures' | 'list' | 'words' | 'facts' | 'links' | 'piece';

type Part = Omit<Extract<SaidMove, { do: 'band' }>, 'do' | 'on' | 'with' | 'title'>;
type Look = Omit<Extract<SaidMove, { do: 'look' }>, 'do' | 'on' | 'says'>;
type Light = Omit<Extract<SaidMove, { do: 'light' }>, 'do' | 'on' | 'says'>;

/**
 * A kind of website: how its parts lie, what they lie on, how it is written. It says nothing about what is on the page and never
 * changes a colour, so any page can become any of them and stays the person's. Where several values stand, one is drawn: the
 * second time somebody asks, the same kind of site comes out differently.
 */
export type Site = {
  readonly id: string;
  readonly label: string;
  readonly why: string;
  readonly look: { readonly [name in keyof Look]: readonly Look[name][] };
  readonly light: Light;
  /** How each part lies. `all` is for every part that has no rule of its own. */
  readonly parts: { readonly [role in Role | 'all']?: Part | ((n: number) => Part) };
  /** What comes first after the hello. What isn't named keeps its order after it. */
  readonly order?: readonly Role[];
  /** The settings of the page's own things. */
  readonly things?: { readonly [is: string]: Record<string, unknown> };
  /** Everything but the hello comes into one part. */
  readonly together?: { readonly most: number; readonly part: Part };
};

export const SITES: readonly Site[] = [
  {
    id: 'site/letter',
    label: 'A letter, read from the top',
    why: 'One thing after another, the way you would tell it.',
    look: {
      text: ['serif', 'typewriter'],
      letters: ['plain'],
      ground: ['laid', 'creased', 'fine'],
      tie: ['bare'],
    },
    light: { loud: 25, messy: 45, worn: 45 },
    parts: { all: { way: 'one', air: 'far', edge: 'page' } },
    order: ['words', 'pictures', 'piece', 'list'],
    things: {
      'own/title': { size: 'normal', align: 'left' },
      'own/words': { as: 'lead', size: 'normal', align: 'left' },
      'own/pictures': { way: 'one' },
      'own/links': { as: 'words' },
    },
  },
  {
    id: 'site/poster',
    label: 'A poster, the name very large',
    why: 'Read from across the street, the rest is small print.',
    look: {
      text: ['narrow', 'grotesk'],
      letters: ['print', 'paint'],
      ground: ['plain', 'plaster'],
      tie: ['bare'],
    },
    light: { loud: 92, messy: 50, worn: 55 },
    parts: {
      hello: { way: 'full', edge: 'window' },
      all: { way: 'side', wide: 3, air: 'close', edge: 'page' },
    },
    order: ['facts', 'list'],
    things: {
      'own/title': { size: 'huge', align: 'middle' },
      'own/words': { as: 'plain', size: 'small', align: 'left' },
      'own/pictures': { way: 'strip' },
      'own/links': { as: 'words' },
    },
  },
  {
    id: 'site/wall',
    label: 'A wall, everything at once',
    why: 'Nobody has to scroll to know who you are.',
    look: {
      text: ['grotesk', 'round'],
      letters: ['sticker', 'cut', 'plain'],
      ground: ['plaster', 'cracked', 'concrete'],
      tie: ['frame', 'tape'],
    },
    light: { loud: 60, messy: 62, worn: 50 },
    parts: { hello: { way: 'one', air: 'close' }, all: { way: 'grid', wide: 3, air: 'close' } },
    things: {
      'own/title': { size: 'big', align: 'left' },
      'own/words': { as: 'plain', size: 'normal' },
      'own/pictures': { way: 'wall' },
      'own/links': { as: 'buttons' },
    },
    together: { most: 12, part: { way: 'grid', wide: 4, air: 'close', edge: 'window' } },
  },
  {
    id: 'site/magazine',
    label: 'A magazine, in columns',
    why: 'Large, small, large: the eye never gets tired.',
    look: {
      text: ['news', 'serif'],
      letters: ['plain', 'print'],
      ground: ['fine', 'plain'],
      tie: ['bare'],
    },
    light: { loud: 55, messy: 30, worn: 45 },
    parts: {
      hello: { way: 'side', wide: 2, edge: 'window', air: 'normal' },
      pictures: { way: 'full', edge: 'window' },
      all: (n) => ({ way: 'side', wide: n % 2 ? 2 : 3, air: 'normal', edge: 'page' }),
    },
    order: ['pictures', 'words'],
    things: {
      'own/title': { size: 'huge', align: 'left' },
      'own/words': { as: 'lead', size: 'normal' },
      'own/pictures': { way: 'two' },
      'own/list': { as: 'columns' },
      'own/links': { as: 'words' },
    },
  },
  {
    id: 'site/dark',
    label: 'A dark room, one thing lit',
    why: 'One thing at a time, and nothing beside it.',
    look: {
      text: ['grotesk', 'mono'],
      letters: ['bulbs', 'chrome', 'plain'],
      ground: ['plain', 'concrete'],
      tie: ['bare'],
    },
    light: { to: 'night', night: 92, loud: 70, messy: 50, worn: 40 },
    parts: { all: { way: 'full', edge: 'window', air: 'far' } },
    order: ['pictures', 'piece', 'list'],
    things: {
      'own/title': { size: 'huge', align: 'middle' },
      'own/words': { as: 'plain', size: 'big', align: 'middle' },
      'own/picture': { shape: 'own' },
      'own/pictures': { way: 'one' },
      'own/links': { as: 'lines' },
    },
  },
  {
    id: 'site/index',
    label: 'An index, quiet lines only',
    why: 'All there is, for people who know what they want.',
    look: {
      text: ['mono', 'typewriter', 'grotesk'],
      letters: ['plain'],
      ground: ['plain', 'speckled'],
      tie: ['bare'],
    },
    light: { loud: 5, messy: 20, worn: 40 },
    parts: { all: { way: 'list', air: 'close', edge: 'page' } },
    order: ['list', 'facts', 'links'],
    things: {
      'own/title': { size: 'small', align: 'left' },
      'own/words': { as: 'plain', size: 'small', align: 'left' },
      'own/pictures': { way: 'strip' },
      'own/picture': { shape: 'square' },
      'own/list': { as: 'lines' },
      'own/links': { as: 'lines' },
      'own/player': { as: 'line' },
    },
  },
  {
    id: 'site/table',
    label: 'A table with everything on it',
    why: 'As if you had just emptied your pockets.',
    look: {
      text: ['typewriter', 'round'],
      letters: ['cut', 'paint', 'sticker'],
      ground: ['oak', 'boards', 'linen'],
      tie: ['tape', 'clip'],
    },
    light: { loud: 50, messy: 72, worn: 62 },
    parts: { all: { way: 'one', air: 'normal' } },
    things: {
      'own/title': { size: 'big' },
      'own/words': { as: 'hand', size: 'normal' },
      'own/picture': { shape: 'own' },
      'own/pictures': { way: 'two' },
      'own/links': { as: 'buttons' },
    },
    together: { most: 7, part: { way: 'free', edge: 'page' } },
  },
  {
    id: 'site/film',
    label: 'Rows from edge to edge',
    why: 'Pictures and words share a row, like frames of one film.',
    look: {
      text: ['round', 'grotesk'],
      letters: ['plain', 'pixels'],
      ground: ['plain', 'card'],
      tie: ['bare', 'frame'],
    },
    light: { loud: 60, messy: 40, worn: 35 },
    parts: {
      hello: { way: 'one', air: 'normal' },
      all: { way: 'strip', edge: 'window', air: 'normal' },
    },
    order: ['pictures', 'piece'],
    things: {
      'own/title': { size: 'big', align: 'left' },
      'own/words': { as: 'plain', size: 'normal' },
      'own/pictures': { way: 'strip' },
      'own/links': { as: 'buttons' },
    },
    together: { most: 14, part: { way: 'strip', edge: 'window' } },
  },
  {
    id: 'site/board',
    label: 'A board, pinned and written on',
    why: 'Things come and go, and people come by to look.',
    look: {
      text: ['typewriter', 'news'],
      letters: ['cut', 'print'],
      ground: ['card', 'sack', 'shed'],
      tie: ['pin', 'tape'],
    },
    light: { loud: 45, messy: 78, worn: 72 },
    parts: {
      hello: { way: 'one', air: 'normal' },
      all: { way: 'side', wide: 2, air: 'normal', edge: 'page' },
    },
    order: ['list', 'piece', 'pictures'],
    things: {
      'own/title': { size: 'normal', align: 'middle' },
      'own/words': { as: 'hand', size: 'big' },
      'own/pictures': { way: 'two' },
      'own/links': { as: 'lines' },
    },
  },
  {
    id: 'site/shopfront',
    label: 'A front: sign, then the facts',
    why: 'Who, when and where, before anything else.',
    look: {
      text: ['slab', 'narrow'],
      letters: ['paint', 'print'],
      ground: ['brick', 'shed', 'cracked'],
      tie: ['frame'],
    },
    light: { loud: 75, messy: 45, worn: 65 },
    parts: {
      hello: { way: 'full', edge: 'window' },
      facts: { way: 'side', wide: 2, air: 'normal', edge: 'window' },
      all: { way: 'one', air: 'normal' },
    },
    order: ['facts', 'list', 'pictures'],
    things: {
      'own/title': { size: 'huge', align: 'left' },
      'own/words': { as: 'plain', size: 'big' },
      'own/pictures': { way: 'strip' },
      'own/list': { as: 'columns' },
      'own/links': { as: 'buttons' },
    },
  },
  {
    id: 'site/gallery',
    label: 'A gallery with small labels',
    why: 'Room around a thing says that it matters.',
    look: {
      text: ['serif', 'grotesk'],
      letters: ['plain'],
      ground: ['plaster', 'plain'],
      tie: ['frame', 'bare'],
    },
    light: { loud: 12, messy: 25, worn: 30 },
    parts: { all: { way: 'one', air: 'far', edge: 'window' } },
    order: ['pictures', 'piece', 'words'],
    things: {
      'own/title': { size: 'small', align: 'middle' },
      'own/words': { as: 'plain', size: 'small', align: 'middle' },
      'own/picture': { shape: 'own' },
      'own/pictures': { way: 'two' },
      'own/links': { as: 'words' },
    },
  },
];

/** What a part is there for. */
export function roleOf(page: Page, band: Band, things: readonly Thing[]): Role {
  const first = page.bands.find((one) => one.room === band.room && !one.hidden);
  if (first?.id === band.id) return 'hello';
  const is = (...keys: string[]) => things.some((one) => keys.includes(one.is));
  if (things.some((one) => /^(small|core)\//.test(one.is))) return 'piece';
  if (is('own/picture', 'own/pictures', 'own/cut')) return 'pictures';
  if (is('own/list')) return 'list';
  if (is('own/facts')) return 'facts';
  if (is('own/links', 'own/link')) return 'links';
  return 'words';
}
