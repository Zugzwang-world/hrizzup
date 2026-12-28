import { isWordy } from '@hrizzup/page';
import type { SaidMove } from '../vocabulary.ts';
import type { At, Idea } from './idea.ts';

/**
 * What a thing can become with nothing but the page's own means. Elements of the shelf come beside these; for some things
 * (opening hours, a film, a core element) these are all there is. One entry here is one idea for everybody: nothing in it is
 * about a trade, a colour or a name.
 */

type Part = Omit<Extract<SaidMove, { do: 'band' }>, 'do' | 'on' | 'with'>;
/** A part of the page of its own: the one it has if nothing else is in it, a new one otherwise. */
const own = ({ alone, band, thing }: At, part: Part): SaidMove =>
  alone ? { do: 'band', on: band.id, ...part } : { do: 'band', with: [thing.id], ...part };
const set = ({ thing }: At, look: Record<string, unknown>): SaidMove => ({
  do: 'look',
  on: thing.id,
  set: look,
});
const tie = ({ thing }: At, how: string): SaidMove => ({ do: 'look', on: thing.id, tie: how });
const become = ({ thing }: At, what: string): SaidMove[] =>
  thing.is === what ? [] : [{ do: 'swap', on: thing.id, what }];

const letters = (at: At) => at.holds.words.join('').length;
const hasWords = (at: At) =>
  (at.thing.is === 'own/title' || at.thing.is === 'own/words') && letters(at) > 0;
const isPicture = (at: At) => at.thing.is === 'own/picture' || at.thing.is === 'own/cut';
/** A thing with a look of its own that this can be laid on: not words, which would float. */
const isPiece = (at: At) =>
  !hasWords(at) && at.thing.is !== 'own/links' && at.thing.is !== 'own/link';

const WORDS: readonly Idea<At>[] = [
  {
    id: 'words/poster',
    label: 'As large as a poster',
    why: 'Said once, so loud that it needs nothing else.',
    like: 'sign',
    to: (at) =>
      hasWords(at) && letters(at) <= 90
        ? [
            ...become(at, 'own/title'),
            set(at, { size: 'huge', align: 'middle' }),
            own(at, { way: 'full', edge: 'window' }),
          ]
        : undefined,
  },
  {
    id: 'words/hand',
    label: 'Written by hand, taped up',
    why: 'The way a note hangs on a door.',
    like: 'paper',
    to: (at) =>
      hasWords(at) && letters(at) <= 400
        ? [
            ...become(at, 'own/words'),
            set(at, { as: 'hand', size: 'big' }),
            tie(at, 'tape'),
            own(at, { way: 'one', ground: 'creased', air: 'far' }),
          ]
        : undefined,
  },
  {
    id: 'words/said',
    label: 'Like something somebody said',
    why: 'Between two marks it sounds like a person.',
    like: 'words',
    to: (at) =>
      hasWords(at) && letters(at) <= 300
        ? [
            ...become(at, 'own/words'),
            set(at, { as: 'quote', size: 'big', align: 'middle' }),
            own(at, { way: 'one', air: 'far' }),
          ]
        : undefined,
  },
  {
    id: 'words/photo',
    label: 'Over one of your photos',
    why: 'The photo says where we are, the words say the rest.',
    like: 'ground',
    to: (at) =>
      hasWords(at) && letters(at) <= 160 && at.photos[0]
        ? [
            ...(at.thing.is === 'own/title'
              ? [set(at, { size: 'huge' })]
              : [set(at, { size: 'big' })]),
            own(at, { way: 'full', edge: 'window', ground: { sort: 'photo', file: at.photos[0] } }),
          ]
        : undefined,
  },
  {
    id: 'words/wall',
    label: 'Painted on a brick wall',
    why: 'Like the name of a house that has been there for long.',
    like: 'wall',
    to: (at) =>
      hasWords(at) && letters(at) <= 60
        ? [
            ...become(at, 'own/title'),
            set(at, { size: 'big', align: 'left' }),
            own(at, { way: 'full', edge: 'window', ground: 'brick' }),
          ]
        : undefined,
  },
  {
    id: 'words/quiet',
    label: 'Small, with room around it',
    why: 'Quiet words make people lean closer.',
    like: 'room',
    to: (at) =>
      hasWords(at)
        ? [
            set(at, { size: 'small', align: 'middle' }),
            own(at, { way: 'one', air: 'far', edge: 'page' }),
          ]
        : undefined,
  },
];

const PICTURES: readonly Idea<At>[] = [
  {
    id: 'picture/edge',
    label: 'From edge to edge',
    why: 'You stand in it instead of looking at it.',
    like: 'ground',
    to: (at) =>
      isPicture(at) && at.thing.is === 'own/picture'
        ? [
            set(at, { shape: 'wide' }),
            tie(at, 'bare'),
            own(at, { way: 'full', edge: 'window', air: 'close' }),
          ]
        : undefined,
  },
  {
    id: 'picture/frame',
    label: 'Framed, on a plain wall',
    why: 'A lot of wall makes one photo worth a look.',
    like: 'wall',
    to: (at) =>
      isPicture(at)
        ? [
            ...(at.thing.is === 'own/picture' ? [set(at, { shape: 'own' })] : []),
            tie(at, 'frame'),
            own(at, { way: 'one', ground: 'plaster', air: 'far', edge: 'window' }),
          ]
        : undefined,
  },
  {
    id: 'picture/tape',
    label: 'Taped to a sheet of paper',
    why: 'Like a page out of a photo album.',
    like: 'paper',
    to: (at) =>
      isPicture(at)
        ? [
            tie(at, 'tape'),
            { do: 'light', on: at.thing.id, messy: 80, worn: 65 },
            own(at, { way: 'one', ground: 'card', air: 'normal' }),
          ]
        : undefined,
  },
  {
    id: 'picture/round',
    label: 'Round, like a badge',
    why: 'Only the middle counts, and it becomes a sign.',
    like: 'sign',
    to: (at) =>
      at.thing.is === 'own/picture' ? [set(at, { shape: 'round' }), tie(at, 'bare')] : undefined,
  },
  {
    id: 'picture/behind',
    label: 'As the wall behind your words',
    why: 'The photo steps back and carries everything else.',
    like: 'room',
    to: (at) => {
      const { picture } = at.holds;
      const words = at.page.things.find((one) => one.is === 'own/title' && !one.hidden);
      return isPicture(at) && picture && words && at.files[picture]?.sort !== 'cut'
        ? [
            {
              do: 'band',
              on: words.band,
              ground: { sort: 'photo', file: picture },
              edge: 'window',
              way: 'full',
            },
            { do: 'away', on: at.thing.id },
          ]
        : undefined;
    },
  },
  {
    id: 'pictures/strip',
    label: 'In tall rows',
    why: 'Large enough to look at, close enough to compare.',
    like: 'row',
    to: (at) =>
      at.thing.is === 'own/pictures'
        ? [set(at, { way: 'strip' }), own(at, { way: 'one', edge: 'window' })]
        : undefined,
  },
  {
    id: 'pictures/wall',
    label: 'All of them, close together',
    why: 'How many there are is part of what it says.',
    like: 'wall',
    to: (at) =>
      at.thing.is === 'own/pictures'
        ? [set(at, { way: 'wall' }), own(at, { way: 'one', edge: 'window', air: 'close' })]
        : undefined,
  },
  {
    id: 'pictures/one',
    label: 'One after another, very large',
    why: 'Each gets the whole width and nobody skips one.',
    like: 'picture',
    to: (at) =>
      at.thing.is === 'own/pictures'
        ? [set(at, { way: 'one' }), own(at, { way: 'one', edge: 'window', air: 'far' })]
        : undefined,
  },
  {
    id: 'pictures/two',
    label: 'Two beside each other, in an album',
    why: 'Two photos next to each other start to talk.',
    like: 'paper',
    to: (at) =>
      at.thing.is === 'own/pictures'
        ? [
            set(at, { way: 'two' }),
            tie(at, 'frame'),
            own(at, { way: 'one', ground: 'leather', air: 'normal' }),
          ]
        : undefined,
  },
];

const LISTS: readonly Idea<At>[] = [
  {
    id: 'list/lines',
    label: 'One quiet line for each',
    why: 'Read from top to bottom, like a timetable.',
    like: 'lines',
    to: (at) =>
      at.holds.list
        ? [...become(at, 'own/list'), set(at, { as: 'lines' }), own(at, { way: 'one' })]
        : undefined,
  },
  {
    id: 'list/columns',
    label: 'Two columns on printed paper',
    why: 'Like the menu that lies on every table.',
    like: 'paper',
    to: (at) =>
      at.holds.list
        ? [
            ...become(at, 'own/list'),
            set(at, { as: 'columns' }),
            own(at, { way: 'one', ground: 'speckled', air: 'far' }),
          ]
        : undefined,
  },
  {
    id: 'list/pictures',
    label: 'Each with its own photo',
    why: 'People choose with their eyes first.',
    like: 'picture',
    to: (at) =>
      (at.holds.list?.pictures ?? 0) >= 2
        ? [
            ...become(at, 'own/list'),
            set(at, { as: 'pictures' }),
            own(at, { way: 'one', edge: 'window' }),
          ]
        : undefined,
  },
  {
    id: 'list/days',
    label: 'Day by day',
    why: 'What comes next stands first.',
    like: 'row',
    to: (at) =>
      (at.holds.list?.days ?? 0) >= 2
        ? [...become(at, 'own/list'), set(at, { as: 'days' }), own(at, { way: 'one' })]
        : undefined,
  },
  {
    id: 'list/screen',
    label: 'As high as the screen',
    why: 'For a moment there is nothing else.',
    like: 'sign',
    to: (at) =>
      at.holds.list
        ? [
            ...become(at, 'own/list'),
            set(at, { as: 'lines' }),
            own(at, { way: 'full', edge: 'window' }),
          ]
        : undefined,
  },
];

const LINKS: readonly Idea<At>[] = [
  ...(
    [
      ['lines', 'One under another', 'A door each, in a row that is easy to hit.', 'lines'],
      ['buttons', 'Buttons side by side', 'Nobody has to wonder where to press.', 'object'],
      ['words', 'Words in one row', 'They wait until somebody needs them.', 'row'],
    ] as const
  ).map(
    ([as, label, why, like]): Idea<At> => ({
      id: `links/${as}`,
      label,
      why,
      like,
      to: (at) => (at.thing.is === 'own/links' ? [set(at, { as })] : undefined),
    }),
  ),
  ...(
    [
      ['sleeve', 'As its sleeve', 'You pick it up before you hear it.', 'object'],
      ['line', 'One quiet line', 'It is there for whoever looks for it.', 'lines'],
      ['wide', 'Wide, like a screen', 'The evening starts here.', 'picture'],
    ] as const
  ).map(
    ([as, label, why, like]): Idea<At> => ({
      id: `player/${as}`,
      label,
      why,
      like,
      to: (at) =>
        at.thing.is === 'own/player'
          ? [set(at, { as }), ...(as === 'wide' ? [own(at, { way: 'full', edge: 'window' })] : [])]
          : undefined,
    }),
  ),
];

/** What anything can do, whatever it is. */
const ANYTHING: readonly Idea<At>[] = [
  {
    id: 'any/wall',
    label: 'Framed, on a brick wall',
    why: 'Things on a wall are there to stay.',
    like: 'wall',
    to: (at) =>
      isPiece(at)
        ? [tie(at, 'frame'), own(at, { way: 'one', ground: 'brick', edge: 'window', air: 'far' })]
        : undefined,
  },
  {
    id: 'any/board',
    label: 'Pinned up, a little crooked',
    why: 'Somebody was here and put it up for you.',
    like: 'paper',
    to: (at) =>
      isPiece(at)
        ? [
            tie(at, 'pin'),
            { do: 'light', on: at.thing.id, messy: 78 },
            own(at, { way: 'one', ground: 'card' }),
          ]
        : undefined,
  },
  {
    id: 'any/table',
    label: 'Lying on a wooden table',
    why: 'Close enough to pick it up.',
    like: 'table',
    to: (at) =>
      isPiece(at)
        ? [
            // words lie there on a sheet of their own
            tie(at, isWordy(at.thing) ? 'clip' : 'bare'),
            { do: 'light', on: at.thing.id, messy: 70 },
            own(at, { way: 'one', ground: 'oak', edge: 'window' }),
          ]
        : undefined,
  },
  {
    id: 'any/screen',
    label: 'Alone, as high as the screen',
    why: 'For a moment there is nothing else.',
    like: 'room',
    to: (at) =>
      at.band.way === 'full' && at.alone ? undefined : [own(at, { way: 'full', air: 'far' })],
  },
  {
    id: 'any/first',
    label: 'The first thing people see',
    why: 'What stands on top is what the page is about.',
    like: 'sign',
    seen: 'page',
    to: (at) =>
      at.page.bands.find((one) => one.room === at.band.room)?.id === at.band.id
        ? undefined
        : [own(at, { way: 'one', where: 'first' })],
  },
  {
    id: 'any/worn',
    label: 'As if it had always been there',
    why: 'Used things are trusted.',
    like: 'object',
    to: (at) =>
      isPiece(at) && !hasWords(at)
        ? [{ do: 'light', on: at.thing.id, worn: 92, messy: 60 }, tie(at, 'stitch')]
        : undefined,
  },
];

export const THING_IDEAS: readonly Idea<At>[] = [
  ...WORDS,
  ...PICTURES,
  ...LISTS,
  ...LINKS,
  ...ANYTHING,
];
