import { type LearntWay, PATTERNS, toPattern, type Word, wayId, words } from './package.ts';

/**
 * Learnt ways as sentences, for an admin. The sentence of a way that becomes an idea is the package's own (`toPattern`), so it is
 * said in one place: on somebody's page it names what stands there ("your price list"), and here, with no page at hand, each name
 * becomes the plain noun ("a list with prices"). Only a way that never becomes an idea has a sentence of this file's: an admin sees
 * everything that was learnt, and can strike it.
 */

export type Sentence = { id: string; says: string; why: string };

/** What a word is called in a sentence. */
const NOUNS: Readonly<Record<Word, string>> = {
  object: 'an object',
  paper: 'a piece of paper',
  'box or drawer': 'a box or a drawer',
  'machine or screen': 'a machine or a screen',
  player: 'a player',
  'sign or title': 'a sign or a title',
  'wall or shelf': 'a wall or a shelf',
  room: 'a room',
  map: 'a map',
  'toy or game': 'a toy or a game',
  'clock or counter': 'a clock or a counter',
  'pet or companion': 'a pet or a companion',
  'whole page': 'a whole page',
  background: 'a background',
  words: 'a text',
  picture: 'a picture',
  list: 'a list',
  link: 'a link',
  people: 'a group of people',
  dated: 'a list with days',
  priced: 'a list with prices',
  counted: 'a list with numbers',
  sounding: 'a list with sounds',
  pictured: 'a list with pictures',
  linked: 'a list with links',
  noted: 'a list with notes',
  plain: 'a plain list',
};
const WORDS = Object.keys(NOUNS) as Word[];
const LISTS = WORDS.filter((word) => !words.KINDS.some((kind) => kind === word));
const isWord = (word: string): word is Word => word in NOUNS;

/** How a part of the page lies, as our own sentence says it when the package has none. */
const LIES = {
  one: 'one below the other',
  side: 'side by side',
  grid: 'in a grid',
  strip: 'in a strip',
  list: 'as a plain list',
  full: 'across the whole screen',
  free: 'placed freely',
} as const;
const liesAs = (way: string) => LIES[way as keyof typeof LIES] ?? 'in another way';

const asSentence = (line: string) => line.charAt(0).toUpperCase() + line.slice(1);

/**
 * Puts plain nouns where an idea names things, with the quotes round a list's title gone. A reason that comes after a sentence says
 * "that list": the sentence has named it already.
 */
function fill(line: string, [, a, b]: LearntWay, isReason = false): string {
  const names: Readonly<Record<string, string>> = {
    other: isWord(b) ? NOUNS[b] : 'something else',
    b: isWord(b) ? NOUNS[b] : 'something else',
    now: 'something else',
    onelies: 'laid out in another way',
    piece: 'a piece from the shelf',
    ...(isReason ? { list: 'that list' } : {}),
  };
  return asSentence(line.replace(/“?\{(\w+)[^}]*\}”?/g, (_, name) => names[name] ?? NOUNS[a]));
}

/** What a way without an idea says. */
function known([verb, , b]: LearntWay): string {
  if (verb === 'first') return 'Let {a} open the page.';
  if (verb === 'band') return `Show {a} ${liesAs(b)}.`;
  if (verb === 'pour') return 'Pour {a} into {b}.';
  return verb === 'swap' ? 'Turn {a} into {b}.' : 'Put {b} next to {a}.';
}

export function sentenceOf(way: LearntWay): Sentence {
  const idea = toPattern(way);
  const says = idea?.says ?? known(way);
  const why =
    idea?.why ??
    (way[0] === 'swap'
      ? 'It never is an idea by itself. It brings {b} up earlier among the other forms a thing could take.'
      : 'It is known, but no idea comes from it.');
  return { id: wayId(way), says: fill(says, way), why: fill(why, way, true) };
}

/** Every way there could be: the lists are short and fixed, so that is under three thousand. */
export function* allWays(): Generator<LearntWay> {
  for (const far of [0, 1] as const) {
    for (const a of WORDS) {
      yield ['first', a, '', far, []];
      for (const b of Object.keys(LIES) as (keyof typeof LIES)[]) yield ['band', a, b, far, []];
      for (const b of WORDS) if (a !== b) yield ['beside', a, b, far, []];
    }
    for (const b of words.KINDS) {
      for (const a of LISTS) yield ['pour', a, b, far, []];
      for (const a of words.KINDS) if (a !== b) yield ['swap', a, b, far, []];
    }
  }
}

let byId: Map<string, LearntWay> | undefined;

/**
 * What an ID stands for. The list of what was struck holds IDs only, and the next version no longer has the way itself, so it is found
 * again among all there could be, or in our written book.
 */
export function sentenceWithId(id: string): Sentence | null {
  byId ??= new Map([...allWays()].map((way) => [wayId(way), way]));
  const way = byId.get(id);
  if (way) return sentenceOf(way);
  const written = PATTERNS.find((one) => one.id === id);
  if (!written) return null;
  const plain = (line: string) => line.replace(/\{\w+\}/g, '…');
  return { id, says: plain(written.says), why: plain(written.why) };
}
