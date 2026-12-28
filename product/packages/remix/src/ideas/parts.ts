import type { FileFacts } from '@hrizzup/page';
import type { Band, Page, Thing } from '../page.ts';
import type { SaidMove } from '../vocabulary.ts';
import type { Idea } from './idea.ts';

/** Where a part of the page is asked for another way to lie. */
export type AtPart = {
  readonly page: Page;
  readonly band: Band;
  readonly things: readonly Thing[];
  /** Photos of the page that don't lie in this part. */
  readonly photos: readonly string[];
  readonly files: Readonly<Record<string, FileFacts>>;
};

type Part = Omit<Extract<SaidMove, { do: 'band' }>, 'do' | 'on' | 'with'>;
const lay = ({ band }: AtPart, part: Part): SaidMove => ({ do: 'band', on: band.id, ...part });
/** A tie holds something with an edge. Words, links and hours would only float in one. */
const HELD = /^(own\/(picture|pictures|cut|ink|player|link)$|small\/|core\/)/;
const held = ({ things }: AtPart, tie: string): SaidMove[] =>
  things
    .filter((one) => HELD.test(one.is))
    .slice(0, 12)
    .map((one) => ({ do: 'look', on: one.id, tie }));
const few = (at: AtPart, least: number) => at.things.length >= least;

/** Other ways for a part to lie, with what is in it. */
export const PART_IDEAS: readonly Idea<AtPart>[] = [
  {
    id: 'part/side',
    label: 'Side by side, on equal terms',
    why: 'Seen at once, so people compare.',
    like: 'row',
    to: (at) =>
      few(at, 2)
        ? [lay(at, { way: 'side', wide: at.things.length === 3 ? 3 : 2, air: 'normal' })]
        : undefined,
  },
  {
    id: 'part/wall',
    label: 'Close together, like a wall',
    why: 'How much there is becomes the picture.',
    like: 'wall',
    to: (at) =>
      few(at, 3)
        ? [lay(at, { way: 'grid', wide: few(at, 8) ? 4 : 3, air: 'close', edge: 'window' })]
        : undefined,
  },
  {
    id: 'part/strip',
    label: 'Shoulder to shoulder',
    why: 'Every row is filled, and nothing stands alone.',
    like: 'row',
    to: (at) => (few(at, 3) ? [lay(at, { way: 'strip', edge: 'window' })] : undefined),
  },
  {
    id: 'part/screens',
    label: 'One at a time, screen high',
    why: 'Each gets a moment for itself.',
    like: 'room',
    to: (at) => [lay(at, { way: 'full', edge: 'window' })],
  },
  {
    id: 'part/lines',
    label: 'Quiet lines, one under another',
    why: 'Quick to read and quick to leave.',
    like: 'lines',
    to: (at) => [lay(at, { way: 'list', air: 'close', edge: 'page' }), ...held(at, 'bare')],
  },
  {
    id: 'part/table',
    label: 'Lying about on a table',
    why: 'As if somebody had just put them down.',
    like: 'table',
    to: (at) =>
      few(at, 2) ? [lay(at, { way: 'free', ground: 'oak' }), ...held(at, 'bare')] : undefined,
  },
  {
    id: 'part/brick',
    label: 'Hung on a brick wall',
    why: 'Things on a wall are there to stay.',
    like: 'wall',
    to: (at) => [
      lay(at, {
        way: few(at, 2) ? 'side' : 'one',
        ground: 'brick',
        edge: 'window',
        air: 'far',
      }),
      ...held(at, 'frame'),
    ],
  },
  {
    id: 'part/paper',
    label: 'Taped to a sheet of paper',
    why: 'Like a page somebody put together by hand.',
    like: 'paper',
    to: (at) => [
      lay(at, { way: few(at, 2) ? 'side' : 'one', ground: 'creased', edge: 'page' }),
      ...held(at, 'tape'),
    ],
  },
  {
    id: 'part/photo',
    label: 'On one of your photos',
    why: 'The photo says where we are.',
    like: 'ground',
    to: (at) =>
      at.photos[0] && at.things.length <= 3
        ? [lay(at, { way: 'full', edge: 'window', ground: { sort: 'photo', file: at.photos[0] } })]
        : undefined,
  },
  {
    id: 'part/room',
    label: 'One by one, with much room',
    why: 'Room around a thing says that it matters.',
    like: 'object',
    to: (at) => [
      lay(at, {
        way: 'one',
        air: 'far',
        edge: 'page',
        ...(at.band.ground?.file ? {} : { ground: 'plain' }),
      }),
    ],
  },
  {
    id: 'part/pinned',
    label: 'Pinned up, a little crooked',
    why: 'Somebody was here and put it up for you.',
    like: 'sign',
    to: (at) => {
      const pinned = held(at, 'pin');
      return pinned.length
        ? [
            ...pinned,
            ...pinned.flatMap((one): SaidMove[] =>
              'on' in one && one.on ? [{ do: 'light', on: one.on, messy: 78 }] : [],
            ),
          ]
        : undefined;
    },
  },
  {
    id: 'part/first',
    label: 'The first thing people see',
    why: 'What stands on top is what the page is about.',
    like: 'object',
    seen: 'page',
    to: (at) =>
      at.page.bands.find((one) => one.room === at.band.room)?.id === at.band.id
        ? undefined
        : [{ do: 'place', on: at.band.id, where: 'first' }],
  },
];
