import { fillers, mostOpen } from './elements.ts';
import { leastLoved, type Making, type Part, type PartName } from './parts.ts';

/**
 * What makes a page look made by nobody, written down as rules. Each fault a judge found in the ninety pages of the invented people
 * became one here. They say what is wrong with a page, never what is beautiful.
 */

const family = (part: Part) => part.name.split('.')[0];
const grounded = (part: Part) => part.band.ground !== undefined;
/** From the whole window to the page's own width, or back: two living things may follow each other like that. */
const shift = (one: Part, two: Part) =>
  family(one) === 'thing' && Boolean(one.scene) !== Boolean(two.scene);
/** Much air, few words, and nothing that shouts. */
export const quiet = (part: Part) => part.weight <= 2 && !part.scene && part.band.air === 'far';
/** The parts that say the name; the one at the end may say it again. */
const NAMED = new Set(
  'name.huge name.window name.photo name.beside name.sentence name.index name.album name.aside name.plain name.small'.split(
    ' ',
  ),
);

/** Whether a part can come next: a page goes big, small, quiet, big, and two of a kind never touch. */
export function follows(before: readonly Part[], part: Part): boolean {
  const last = before.at(-1);
  if (!last) return true;
  if (NAMED.has(part.name) && before.some((one) => NAMED.has(one.name))) return false;
  if (last.scene && part.scene) return false;
  if (last.weight === part.weight && (part.weight === 0 || part.weight === 3)) return false;
  if (before.slice(-2).length === 2 && before.slice(-2).every((one) => one.weight === part.weight))
    return false;
  if (family(last) === family(part) && family(part) !== 'name' && !shift(last, part)) return false;
  if (grounded(last) && grounded(part)) return false;
  return !(grounded(part) && before.filter(grounded).length >= 2);
}

/** Whether a whole page keeps that rhythm from top to bottom. */
export const flows = (parts: readonly Part[]): boolean =>
  parts.every((part, at) => follows(parts.slice(0, at), part));

type Rule = {
  says: string;
  is: (m: Making) => boolean;
  /** The parts that would put it right, if one of them fits in somewhere. */
  mend?: readonly PartName[];
  /** They belong near the top. */
  early?: true;
};

const THINGS: readonly PartName[] = ['thing.page', 'thing.beside', 'thing.window', 'thing.open'];
const PHOTOS: readonly PartName[] = [
  'photos.pair',
  'photos.beside',
  'photos.rows',
  'photos.window',
  'photos.one',
];

/** The first part that holds something: 0 is the opening, and -1 says it is nowhere. */
const at = (m: Making, holds: (bit: Part['bits'][number]) => boolean) =>
  m.parts.findIndex((part) => part.bits.some(holds));
const theirWords =
  ({ stuff: { words } }: Making) =>
  (bit: Part['bits'][number]) =>
    bit.chosen?.source === 'words' ||
    (words !== undefined && (bit.fill.text === words.all || bit.fill.text === words.first));

/** There is so little of theirs that a page says it and stops: less is right, and filling up is wrong. */
const little = ({ stuff }: Making) => fillers(stuff) === 0 && mostOpen(stuff) === 1;
const leastParts = (m: Making): number => {
  if (little(m)) return 2;
  return fillers(m.stuff) > 1 && !m.lean && !m.stuff.answers.gift ? 4 : 3;
};
/** What they love stands as a list or a sentence: it can't fill an element too. */
const listed = ({ left, chosen }: Making) =>
  !left.loves && !chosen.some((one) => one.source === 'loves');

export const RULES: readonly Rule[] = [
  {
    says: 'Their words are missing.',
    is: (m) => m.left.words !== null,
    mend: ['words.lead', 'words.split', 'photos.beside', 'words.plain'],
  },
  {
    says: 'Their words come late.',
    is: (m) => at(m, theirWords(m)) > 3,
  },
  {
    says: 'Their photographs come late, or only inside something else.',
    is: (m) => {
      const first = at(m, (bit) => bit.is === 'own/picture');
      return m.stuff.photos.length > 0 && (first < 0 || first > 2);
    },
    mend: ['photos.window', 'photos.one', 'photos.pair', 'photos.beside'],
    early: true,
  },
  {
    says: 'Nobody says who it is from.',
    is: ({ stuff, parts }) =>
      Boolean(stuff.answers.gift) && !parts.some((part) => family(part) === 'gift'),
    mend: ['gift.beside', 'gift.letter'],
  },
  {
    says: 'None of their photographs is on it.',
    is: (m) => m.stuff.photos.length > 0 && m.left.photos.length === m.stuff.photos.length,
    mend: PHOTOS,
  },
  {
    says: 'Most of their photographs are missing.',
    is: (m) => m.left.photos.length > m.stuff.photos.length * 0.4,
    mend: PHOTOS,
  },
  {
    says: 'What they love is missing.',
    is: (m) => m.left.loves && m.left.named && m.stuff.loves.length >= leastLoved(m),
    mend: ['loves.list', 'loves.sentence'],
  },
  {
    says: 'Too little lives on it.',
    is: (m) => m.chosen.length < Math.min(m.least, Math.max(1, m.least - (listed(m) ? 1 : 0))),
    mend: THINGS,
  },
  { says: 'Their link is missing.', is: (m) => m.left.link },
  { says: 'Where they are is missing.', is: (m) => m.left.city },
  {
    says: 'Nothing goes from edge to edge.',
    is: (m) =>
      !m.lean && !little(m) && !m.parts.some((one) => one.scene || one.band.way === 'full'),
    mend: ['photos.window', 'thing.window'],
  },
  { says: 'It has no quiet place.', is: (m) => m.parts.length > 3 && !m.parts.some(quiet) },
  {
    says: 'It ends before it began.',
    is: (m) => m.parts.length < leastParts(m),
    mend: [...THINGS, ...PHOTOS],
  },
  {
    says: 'More of it waits for them than is theirs.',
    is: ({ chosen, stuff }) =>
      chosen.filter((one) => one.source === 'open').length > mostOpen(stuff),
  },
];

export const wrong = (m: Making): Rule[] => RULES.filter((rule) => rule.is(m));
export const faults = (m: Making): string[] => wrong(m).map((rule) => rule.says);
