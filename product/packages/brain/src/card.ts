import type { RecordLike } from './page.ts';
import type { Card, Facets } from './types.ts';
import {
  type Colour,
  type Goes,
  isWord,
  type Job,
  type Kind,
  type ListName,
  type Made,
  type Mood,
  stepsBetweenEras,
  stepsBetweenGoes,
  stepsBetweenMoods,
} from './words.ts';

/** A card with nothing said about it yet: the middle of everything. */
const PLAIN: Omit<Card, 'id' | 'sort' | 'kind'> = {
  job: [],
  mood: [],
  goes: [],
  made: [],
  era: 'today',
  doing: 'to look at',
  colours: [],
  loud: 30,
  full: 30,
  dark: 30,
  warm: 50,
  moves: 0,
  straight: 90,
  takes: [],
  gives: [],
  opens: [],
};

function own(id: string, kind: Kind, more: Partial<Card>): Card {
  return { ...PLAIN, id, sort: 'own', kind, ...more };
}

/** Our own plain things. They have cards too, so an idea can weigh plain words against an element. */
export const OWN: Readonly<Record<string, Card>> = Object.fromEntries(
  [
    own('own/title', 'sign or title', { job: ['who I am'], made: ['text'], loud: 60, full: 20 }),
    own('own/words', 'words', { job: ['my words'], made: ['text'], loud: 10, full: 50 }),
    own('own/picture', 'picture', {
      job: ['my pictures'],
      made: ['photograph'],
      loud: 50,
      full: 70,
    }),
    own('own/pictures', 'picture', {
      job: ['my pictures'],
      made: ['photograph'],
      loud: 60,
      full: 85,
    }),
    own('own/cut', 'object', { job: ['what I love'], made: ['photograph'], loud: 50, full: 40 }),
    own('own/ink', 'words', { job: ['my words', 'who I am'], made: ['pen'], loud: 35, full: 30 }),
    own('own/link', 'link', {
      job: ['doors to my pages'],
      made: ['text'],
      doing: 'to use',
      loud: 20,
    }),
    own('own/links', 'link', {
      job: ['doors to my pages'],
      made: ['text'],
      doing: 'to use',
      loud: 20,
    }),
    own('own/list', 'list', { job: ['what I make'], made: ['text'], loud: 15, full: 45 }),
    own('own/player', 'player', { job: ['my music'], made: ['screen'], doing: 'to use', loud: 40 }),
    own('own/sound', 'player', { job: ['my music', 'my words'], doing: 'to use', loud: 25 }),
    own('own/facts', 'list', { job: ['where I am', 'right now'], made: ['text'], loud: 10 }),
    own('own/day', 'words', {
      job: ['right now', 'my words'],
      made: ['text', 'photograph'],
      loud: 25,
    }),
    own('own/met', 'people', { job: ['who I am', 'write to me'], made: ['text'], loud: 25 }),
  ].map((card) => [card.id, card]),
);

const LOUD: Readonly<Record<string, number>> = { quiet: 20, 'in between': 50, loud: 85 };
const FULL: Readonly<Record<string, number>> = { thing: 30, star: 45, scene: 60, page: 80 };

function words<L extends ListName, W>(list: L, from: readonly string[] | undefined): W[] {
  return (from ?? []).filter((word) => isWord(list, word)) as W[];
}

function fullOf(size: RecordLike['size']): number {
  if (typeof size === 'string') return FULL[size] ?? 50;
  return size?.page ? 80 : size?.half ? 45 : 60;
}

/** What can be put into a piece: a list, a picture, a song. */
export function takesOf(record: RecordLike): string[] {
  const pours = record.pours?.map((pour) => pour.split(':')[0] ?? '') ?? [];
  return [...new Set([...pours, ...(record.recipes ?? []).map((recipe) => recipe.takes)])];
}

/** A card for anything on the shelf we haven't described ourselves: said by its record, nothing more. */
export function cardOf(record: RecordLike): Card {
  const kind = isWord('kind', record.kind) ? (record.kind as Kind) : 'object';
  const core = record.key.startsWith('core/');
  return {
    ...PLAIN,
    id: record.key,
    sort: core ? 'core' : 'element',
    kind,
    job: words<'job', Job>('job', record.job),
    mood: words<'mood', Mood>('mood', record.mood),
    goes: words<'goes', Goes>('goes', record.goes),
    colours: words<'colour', Colour>('colour', record.colour),
    doing: 'to use',
    loud: LOUD[record.loud ?? ''] ?? 50,
    full: fullOf(record.size),
    takes: takesOf(record),
    how: { job: 'written', mood: 'written', goes: 'written', loud: 'written' },
    ...(record.waits ? { waits: true as const } : {}),
  };
}

function shares(a: readonly string[] | undefined, b: readonly string[]): boolean {
  return a?.some((word) => b.includes(word)) ?? false;
}

/** The lists a set of facets says something about. */
export function said(facets: Facets | undefined): ListName[] {
  return (Object.keys(facets ?? {}) as ListName[]).filter((list) => facets?.[list]?.length);
}

function wordsOf(card: Card, list: ListName): readonly string[] {
  switch (list) {
    case 'kind':
      return [card.kind];
    case 'era':
      return [card.era];
    case 'doing':
      return [card.doing];
    case 'colour':
      return card.colours;
    default:
      return card[list];
  }
}

/** How much of what is asked for a card has: from 0 (nothing) to 1 (one word of every list asked for). */
export function matches(facets: Facets | undefined, card: Card): number {
  const lists = said(facets);
  if (lists.length === 0) return 1;
  const met = lists.filter((list) => shares(facets?.[list], wordsOf(card, list))).length;
  return met / lists.length;
}

function least(steps: number[]): number {
  return steps.length ? Math.min(...steps) : 1;
}

type Life = { goes?: readonly Goes[] };

/** The fewest steps between the lives of two cards; one when either says nothing. */
export function stepsApart(a: Life, b: Life): number {
  return least((a.goes ?? []).flatMap((x) => (b.goes ?? []).map((y) => stepsBetweenGoes(x, y))));
}

/** The two parts of life that are nobody's business (CHARTER.md, 2.3). */
export const UNTOLD: readonly Goes[] = ['love', 'luck and belief'];

/** The parts of life the brain writes down: all but those two. */
export const toldLife = (goes: readonly Goes[]): Goes[] =>
  goes.filter((word) => !UNTOLD.includes(word));

/** Whether a thing comes from another part of life than the page it stands on. Nobody knows when one says nothing. */
export function isFar(thing: readonly Goes[], page: readonly Goes[]): boolean {
  const [a, b] = [toldLife(thing), toldLife(page).slice(0, 3)];
  return a.length > 0 && b.length > 0 && stepsApart({ goes: a }, { goes: b }) >= 2;
}

/**
 * How different two cards are, from 0 (the same) to 1. What a thing is and what it's made of count
 * most, the colour hardly at all: four shades of one thing are one thing.
 */
export function apart(a: Card, b: Card): number {
  const kind = a.kind === b.kind ? 0 : 1;
  const all = new Set<Made>([...a.made, ...b.made]);
  const both = a.made.filter((word) => b.made.includes(word)).length;
  const made = all.size ? 1 - both / all.size : 0;
  const moods = least(a.mood.flatMap((x) => b.mood.map((y) => stepsBetweenMoods(x, y))));
  const lives = stepsApart(a, b);
  const eras = stepsBetweenEras(a.era, b.era);
  const measures =
    (Math.abs(a.loud - b.loud) +
      Math.abs(a.full - b.full) +
      Math.abs(a.dark - b.dark) +
      Math.abs(a.moves - b.moves) +
      Math.abs(a.straight - b.straight)) /
    500;
  return (
    0.3 * kind +
    0.2 * made +
    0.15 * Math.min(1, moods / 3) +
    0.15 * Math.min(1, lives / 3) +
    0.05 * Math.min(1, eras / 4) +
    0.15 * Math.min(1, measures * 2)
  );
}
