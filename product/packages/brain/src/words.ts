/**
 * The fixed words the brain thinks in (CHARTER.md, "What it may know"). Everything it knows about a
 * thing, a page or a person's liking is said with these and with nothing else, so no private word can
 * ever become part of what it knows. A new word is a pull request.
 *
 * The first six lists are the ones our elements were described with when they were made.
 */

export const JOBS = [
  'who I am',
  'my pictures',
  'my music',
  'write to me',
  'what I love',
  'what I make',
  'where I am',
  'right now',
  'doors to my pages',
  'the way in',
  'just to play with',
  'what lies behind',
  'my shelf',
  'my words',
] as const;

export const KINDS = [
  'object',
  'paper',
  'box or drawer',
  'machine or screen',
  'player',
  'sign or title',
  'wall or shelf',
  'room',
  'map',
  'toy or game',
  'clock or counter',
  'pet or companion',
  'whole page',
  'background',
  // Our own plain things (own/…), which aren't elements.
  'words',
  'picture',
  'list',
  'link',
  'people',
] as const;

export const MOODS = [
  'cheerful',
  'cozy',
  'eerie',
  'funny',
  'gentle',
  'loud',
  'melancholy',
  'nostalgic',
  'proud',
  'restless',
  'romantic',
  'secretive',
  'strange',
  'tender',
  'tidy',
  'wild',
] as const;

export const GOES = [
  'music',
  'film and television',
  'games',
  'books and writing',
  'food and drink',
  'animals',
  'plants and gardens',
  'travel and roads',
  'sea and water',
  'sky and weather',
  'night and sleep',
  'home and family',
  'friends',
  'love',
  'school',
  'work and trade',
  'shops and money',
  'sport',
  'clothes and beauty',
  'making things',
  'machines and computers',
  'holidays and parties',
  'childhood',
  'collecting',
  'luck and belief',
  'the city',
  'letters and post',
  'pictures and drawing',
] as const;

/** What a thing is made of: how it is pictured, what its words are written with, what they stand on. */
export const MADE = [
  'photograph',
  'collage',
  'drawing',
  'text',
  'place',
  'old screen',
  'pen',
  'pencil',
  'marker',
  'brush',
  'chalk',
  'typewriter',
  'print',
  'stamp',
  'cut-out letters',
  'letters of wood or metal',
  'thread or cloth',
  'light',
  'scratched or carved',
  'paper',
  'card or ticket',
  'label or tape',
  'picture',
  'wall',
  'wood',
  'metal',
  'glass',
  'cloth',
  'plastic',
  'screen',
  'sign or board',
  'stone or ground',
  'food or skin',
] as const;

export const ERAS = [
  'before 1900',
  '1900 to 1949',
  '1950s',
  '1960s',
  '1970s',
  '1980s',
  '1990s',
  '2000s',
  '2010s',
  'today',
  'no time',
] as const;

export const COLOURS = [
  'red',
  'orange',
  'yellow',
  'green',
  'teal',
  'blue',
  'purple',
  'pink',
  'brown',
  'black',
  'white',
  'grey',
  'many',
] as const;

export const DOINGS = ['to look at', 'to play with', 'to use'] as const;

/** What people do with things. */
export const VERBS = [
  'beside',
  'on',
  'under',
  'pour',
  'lift',
  'swap',
  'light',
  'letter',
  'first',
  'less',
  'band',
] as const;

/** What a list is, told by what at least half of its lines have: the first of these that holds. */
export const LISTED = [
  'dated',
  'priced',
  'counted',
  'sounding',
  'pictured',
  'linked',
  'noted',
  'plain',
] as const;

/** Descriptions from 0 to 100, measured or worked out. None of them is a mark. */
export const MEASURES = ['loud', 'full', 'dark', 'warm', 'moves', 'straight'] as const;

export type Job = (typeof JOBS)[number];
export type Kind = (typeof KINDS)[number];
export type Mood = (typeof MOODS)[number];
export type Goes = (typeof GOES)[number];
export type Made = (typeof MADE)[number];
export type Era = (typeof ERAS)[number];
export type Colour = (typeof COLOURS)[number];
export type Doing = (typeof DOINGS)[number];
export type Verb = (typeof VERBS)[number];
export type Measure = (typeof MEASURES)[number];
export type Listed = (typeof LISTED)[number];
/** What a thing on a page is called in a learnt way: what its list is, else what it is itself. */
export type Word = Kind | Listed;

/** Every list a word can come from, by the name facets use for it. */
export const LISTS = {
  job: JOBS,
  kind: KINDS,
  mood: MOODS,
  goes: GOES,
  made: MADE,
  era: ERAS,
  colour: COLOURS,
  doing: DOINGS,
} as const;

export type ListName = keyof typeof LISTS;

/** True when a value is one of a list's words. */
export function isWord(list: ListName, value: unknown): boolean {
  return typeof value === 'string' && (LISTS[list] as readonly string[]).includes(value);
}

// How far apart two words are, in steps. A step is what a person would call "close to": a bakery and a
// kitchen are one step apart, a bakery and a night sky four. Creativity often carries a way of doing
// things over several steps, so the brain has to be able to count them.

const NEXT_TO: readonly (readonly [Goes, ...Goes[]])[] = [
  ['music', 'night and sleep', 'holidays and parties', 'friends'],
  ['film and television', 'pictures and drawing', 'night and sleep', 'games'],
  ['games', 'childhood', 'friends', 'machines and computers', 'sport', 'luck and belief'],
  ['books and writing', 'school', 'letters and post', 'pictures and drawing'],
  ['food and drink', 'home and family', 'shops and money', 'plants and gardens'],
  ['animals', 'plants and gardens', 'childhood', 'sea and water'],
  ['plants and gardens', 'home and family', 'sky and weather'],
  ['travel and roads', 'sea and water', 'the city', 'letters and post'],
  ['sea and water', 'sky and weather'],
  ['sky and weather', 'night and sleep', 'luck and belief'],
  ['night and sleep', 'the city', 'love'],
  ['home and family', 'childhood', 'friends', 'love'],
  ['friends', 'love', 'holidays and parties', 'sport'],
  ['love', 'letters and post'],
  ['school', 'childhood', 'work and trade'],
  ['work and trade', 'shops and money', 'machines and computers', 'making things'],
  ['shops and money', 'clothes and beauty', 'the city', 'collecting'],
  ['clothes and beauty', 'making things'],
  ['making things', 'pictures and drawing', 'machines and computers'],
  ['holidays and parties', 'luck and belief', 'clothes and beauty'],
  ['childhood', 'collecting'],
  ['collecting', 'letters and post', 'pictures and drawing'],
];

const goesSteps = new Map<string, number>();

function measureGoes(): void {
  const next = new Map<Goes, Set<Goes>>(GOES.map((word) => [word, new Set<Goes>()]));
  for (const [from, ...others] of NEXT_TO) {
    for (const to of others) {
      next.get(from)?.add(to);
      next.get(to)?.add(from);
    }
  }
  for (const start of GOES) {
    const seen = new Map<Goes, number>([[start, 0]]);
    const queue: Goes[] = [start];
    for (let at = queue.shift(); at; at = queue.shift()) {
      for (const to of next.get(at) ?? []) {
        if (seen.has(to)) continue;
        seen.set(to, (seen.get(at) ?? 0) + 1);
        queue.push(to);
      }
    }
    for (const [to, steps] of seen) goesSteps.set(`${start}|${to}`, steps);
  }
}
measureGoes();

/** Where each mood lies: how light it feels (across) and how much it stirs (up), from -1 to 1. */
const MOOD_AT: Record<Mood, readonly [number, number]> = {
  cheerful: [0.8, 0.5],
  cozy: [0.7, -0.5],
  eerie: [-0.7, 0.1],
  funny: [0.6, 0.7],
  gentle: [0.6, -0.7],
  loud: [0.2, 1],
  melancholy: [-0.7, -0.7],
  nostalgic: [0, -0.5],
  proud: [0.6, 0.2],
  restless: [-0.3, 0.8],
  romantic: [0.5, -0.2],
  secretive: [-0.3, -0.2],
  strange: [-0.4, 0.5],
  tender: [0.4, -0.8],
  tidy: [0.3, -0.3],
  wild: [0, 1],
};

/** Steps between two things of life: 0 for the same, 1 for neighbours, and so on. */
export function stepsBetweenGoes(a: Goes, b: Goes): number {
  return goesSteps.get(`${a}|${b}`) ?? 5;
}

/** Steps between two moods: 0 for the same, up to 4 for opposites. */
export function stepsBetweenMoods(a: Mood, b: Mood): number {
  if (a === b) return 0;
  const [ax, ay] = MOOD_AT[a];
  const [bx, by] = MOOD_AT[b];
  return Math.max(1, Math.round(Math.hypot(ax - bx, ay - by) / 0.5));
}

/** Steps between two times. Something out of time is one step from everything. */
export function stepsBetweenEras(a: Era, b: Era): number {
  if (a === b) return 0;
  if (a === 'no time' || b === 'no time') return 1;
  return Math.abs(ERAS.indexOf(a) - ERAS.indexOf(b));
}
