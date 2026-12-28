import type { PartName } from './parts.ts';
import type { Stuff } from './stuff.ts';

/**
 * What a website can be, seen as a whole: which parts come in which order. Each row of `goes` is one place on the page; the first of its
 * parts that can be made stands there, and a place for which nothing is there is left out. A new shape is a new entry.
 */
export type Shape = {
  id: string;
  /** What the person reads. */
  says: string;
  /** The page only makes sense with this. */
  needs?: (stuff: Stuff) => boolean;
  /** A page somebody makes for somebody else; these are for nothing else, and such a page is always one of these. */
  gift?: true;
  /** Meant to be lean: one living thing is enough. */
  lean?: true;
  /** Its opening, tried in an order of chance. */
  opens: readonly PartName[];
  goes: readonly (readonly PartName[])[];
};

const pictures = (least: number) => (stuff: Stuff) =>
  stuff.photos.filter((one) => one.good).length >= least;
const talks = (stuff: Stuff) => Boolean(stuff.words);
/** A small photograph needs something to stand beside. */
const beside = (stuff: Stuff) =>
  stuff.photos.length === 0 || pictures(1)(stuff) || talks(stuff) || stuff.loves.length >= 3;
/** Something to go on with after the name. */
const gave = (stuff: Stuff) =>
  talks(stuff) || Boolean(stuff.link) || stuff.photos.length > 0 || stuff.loves.length > 0;

/** Enough for a page that goes on. */
const much = (stuff: Stuff) => pictures(3)(stuff) && talks(stuff);

const END: readonly (readonly PartName[])[] = [
  ['photos.rows', 'photos.beside', 'photos.one'],
  ['words.lead', 'words.plain'],
  ['end.photo', 'end.ground', 'end.plain'],
];

export const SHAPES: readonly Shape[] = [
  {
    id: 'long',
    says: 'One long page',
    needs: gave,
    opens: ['name.huge', 'name.beside', 'name.photo'],
    goes: [
      ['photos.window', 'thing.window'],
      ['words.lead', 'words.split', 'loves.list'],
      ['thing.page', 'thing.open'],
      ['photos.pair', 'photos.beside', 'loves.sentence'],
      ['thing.beside', 'thing.page', 'thing.open'],
      ...END,
    ],
  },
  {
    id: 'works',
    says: 'The work first',
    needs: pictures(3),
    opens: ['name.small', 'name.sign'],
    goes: [
      ['photos.window', 'photos.one', 'photos.pair', 'name.plain'],
      ['words.lead', 'words.split', 'loves.list'],
      ['thing.page', 'thing.window'],
      ['photos.pair', 'photos.beside'],
      ['thing.beside', 'thing.open'],
      ['photos.rows', 'photos.one'],
      ['loves.sentence'],
      ['words.plain'],
      ['end.photo', 'end.ground', 'end.plain'],
    ],
  },
  {
    id: 'poster',
    says: 'A poster, and little more',
    lean: true,
    needs: beside,
    opens: ['name.window'],
    goes: [
      ['photos.beside', 'words.lead', 'loves.list', 'photos.one', 'photos.pair'],
      ['thing.window', 'thing.page'],
      ['photos.pair', 'thing.beside', 'words.plain'],
      ['end.ground', 'end.plain'],
    ],
  },
  {
    id: 'statement',
    says: 'Your own words as the headline',
    // a small photograph needs something to stand beside when the headline has taken the words
    needs: (stuff) =>
      talks(stuff) &&
      (stuff.photos.length === 0 || pictures(1)(stuff) || Boolean(stuff.words?.rest)),
    opens: ['name.sentence'],
    goes: [
      ['thing.window', 'photos.window'],
      ['words.plain', 'loves.list'],
      ['photos.pair', 'photos.beside'],
      ['thing.beside', 'thing.page'],
      ['loves.sentence'],
      ['thing.window', 'thing.open'],
      ['photos.rows', 'photos.beside'],
      ['end.photo', 'end.ground', 'end.plain'],
    ],
  },
  {
    id: 'index',
    says: 'A name and a list, like the front of a book',
    needs: (stuff) => stuff.loves.length >= 3 && (talks(stuff) || pictures(1)(stuff)),
    opens: ['name.index', 'name.album'],
    goes: [
      ['photos.window', 'thing.window', 'photos.pair'],
      ['words.lead', 'words.plain', 'photos.beside'],
      ['thing.beside', 'thing.page'],
      ['photos.pair', 'photos.rows'],
      ['thing.window', 'thing.open'],
      ...END,
    ],
  },
  {
    id: 'scene',
    says: 'A place to walk into',
    needs: beside,
    // whoever comes in knows at once whose place it is: the name is on the element, or stands above it
    opens: ['name.sign', 'name.small'],
    goes: [
      ['thing.window', 'photos.window'],
      ['name.aside', 'name.plain'],
      ['words.shout', 'words.lead', 'loves.sentence'],
      ['photos.pair', 'photos.one', 'photos.beside'],
      ['thing.page', 'thing.beside'],
      ['loves.sentence', 'photos.rows'],
      ['thing.window', 'thing.open'],
      ...END,
    ],
  },
  {
    id: 'row',
    says: 'Pictures from edge to edge, then you',
    needs: pictures(3),
    opens: ['name.under', 'name.sign'],
    goes: [
      ['name.plain'],
      ['words.shout', 'words.hand', 'loves.sentence'],
      ['thing.beside', 'thing.page'],
      ['photos.window', 'photos.one', 'photos.pair'],
      ['thing.page', 'thing.open'],
      ...END,
    ],
  },
  {
    id: 'note',
    says: 'A note by hand, and what goes with it',
    needs: (stuff) => talks(stuff) && (stuff.words?.all.length ?? 999) <= 240,
    opens: ['name.huge', 'name.beside'],
    goes: [
      ['words.hand'],
      ['thing.window'],
      ['photos.beside', 'photos.pair'],
      ['thing.beside', 'thing.page', 'loves.list'],
      ['photos.rows'],
      ['end.photo', 'end.ground', 'end.plain'],
    ],
  },
  {
    id: 'one',
    says: 'One thing on one screen',
    lean: true,
    needs: (stuff) => !much(stuff),
    opens: ['name.beside', 'name.plain'],
    goes: [
      ['thing.beside', 'thing.page', 'thing.open'],
      ['photos.beside', 'words.lead', 'words.plain'],
      ['end.photo', 'end.ground', 'end.plain'],
    ],
  },
  {
    id: 'front',
    says: 'Your name, and something alive beside it',
    opens: ['name.thing', 'name.aside', 'name.huge'],
    goes: [
      ['words.shout', 'words.lead', 'loves.sentence'],
      ['photos.window', 'photos.pair', 'photos.one'],
      ['thing.page', 'loves.list'],
      ['photos.beside', 'words.plain'],
      ['end.photo', 'end.ground', 'end.plain'],
    ],
  },
  {
    id: 'club',
    says: 'A front, what you’re about, and the way in',
    needs: (stuff) => stuff.answers.kind !== 'person',
    opens: ['name.photo', 'name.beside', 'name.window'],
    goes: [
      ['words.split', 'words.lead', 'loves.list'],
      ['thing.window', 'thing.open'],
      ['photos.pair', 'photos.beside'],
      ['loves.sentence', 'thing.beside'],
      ['thing.page', 'thing.window'],
      ...END,
    ],
  },
  {
    id: 'letter',
    says: 'A letter that goes on',
    gift: true,
    opens: ['gift.letter'],
    goes: [
      ['thing.page', 'loves.list', 'loves.sentence'],
      ['photos.window', 'photos.one', 'photos.beside'],
      ['loves.list', 'thing.page', 'thing.beside'],
      ['thing.window', 'thing.open'],
      ['end.ground', 'end.plain'],
    ],
  },
  {
    id: 'surprise',
    says: 'Something to play with first, then the letter',
    gift: true,
    opens: ['thing.window'],
    goes: [
      ['gift.beside', 'gift.letter'],
      ['thing.page'],
      ['photos.window', 'photos.beside'],
      ['loves.sentence', 'loves.list'],
      ['end.ground', 'end.plain'],
    ],
  },
  {
    id: 'headline',
    says: 'Your first sentence as the headline',
    gift: true,
    opens: ['gift.headline', 'gift.letter'],
    goes: [
      ['photos.window', 'thing.window'],
      ['loves.list', 'loves.sentence'],
      ['thing.page', 'thing.beside'],
      ['photos.beside'],
      ['end.photo', 'end.ground', 'end.plain'],
    ],
  },
  {
    id: 'portrait',
    says: 'Their picture and your letter beside it',
    needs: (stuff) => stuff.photos.length > 0,
    gift: true,
    opens: ['gift.beside'],
    goes: [
      ['loves.sentence', 'loves.list'],
      ['thing.window', 'thing.page'],
      ['photos.rows', 'photos.beside'],
      ['thing.beside'],
      ['end.ground', 'end.plain'],
    ],
  },
];
