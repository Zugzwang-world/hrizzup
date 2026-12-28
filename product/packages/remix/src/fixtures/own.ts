/**
 * The page's own things ("own/…"): one record each, in the same shape as an element's `plug.json`, so the drawer, `fit`,
 * the moves and a person's own AI read them exactly as they read an element. Drawn by `components/sheet` (lane B).
 *
 * Two rules that hold for all of them:
 * - every item of a list has a stable `id` for ever, because a link can hide a single item;
 * - any value of `fill` may be `{ "$from": "…" }` (shared file, 3.2). `as: "own"` hands a list's items over as they are.
 */

type Kind =
  | { kind: 'text' | 'long_text'; ask: string; max: number; from?: string; need?: true }
  | { kind: 'number'; ask?: string; label?: string; min: number; max: number; default?: number }
  | { kind: 'boolean'; ask?: string; label?: string; default?: boolean }
  | { kind: 'date'; ask: string }
  | { kind: 'link'; ask: string; need?: true }
  | {
      kind: 'file';
      of: 'picture' | 'cut' | 'ink' | 'sound';
      ask: string;
      from?: string;
      need?: true;
    }
  | { kind: 'colour'; label: string; as?: string; default: string }
  | { kind: 'choice'; label: string; options: { name: string; label: string }[]; default: string }
  | { kind: 'list'; ask?: string; max: number; of: Kind }
  | { kind: 'group'; fields: Record<string, Kind> };

export type OwnRecord = {
  key: `own/${string}`;
  version: 1;
  name: string;
  says: string;
  fill: Record<string, Kind>;
  look: Record<string, Kind>;
  /** The least that must be there; without it the thing is left out of a published page. */
  starts: string[];
  /** The words a machine may read as the thing's plain text. */
  about: string[];
};

const align: Kind = {
  kind: 'choice',
  label: 'Lies',
  options: [
    { name: 'left', label: 'Left' },
    { name: 'middle', label: 'In the middle' },
    { name: 'right', label: 'Right' },
  ],
  default: 'left',
};

const sizes = (...names: [string, string][]): Kind => ({
  kind: 'choice',
  label: 'Size',
  options: names.map(([name, label]) => ({ name, label })),
  default: 'normal',
});

const picture = (ask: string, need?: true): Kind => ({
  kind: 'file',
  of: 'picture',
  ask,
  from: 'photos',
  ...(need ? { need } : {}),
});

const records: Record<string, Omit<OwnRecord, 'key'>> = {
  'own/title': {
    version: 1,
    name: 'Title',
    says: 'Large words, in the page’s own letters.',
    fill: {
      text: { kind: 'text', ask: 'What should it say?', max: 120, from: 'name', need: true },
      under: { kind: 'text', ask: 'A line under it', max: 200, from: 'line' },
    },
    look: {
      size: sizes(
        ['small', 'Small'],
        ['normal', 'Normal'],
        ['big', 'Big'],
        ['huge', 'As big as it goes'],
      ),
      align,
    },
    starts: ['text'],
    about: ['fill.text', 'fill.under'],
  },
  'own/words': {
    version: 1,
    name: 'Words',
    says: 'Plain words. An empty line starts a new paragraph.',
    fill: { text: { kind: 'long_text', ask: 'Write what you want to say', max: 4000, need: true } },
    look: {
      size: sizes(['small', 'Small'], ['normal', 'Normal'], ['big', 'Big']),
      as: {
        kind: 'choice',
        label: 'Written',
        options: [
          { name: 'plain', label: 'Plain' },
          { name: 'lead', label: 'As an opening' },
          { name: 'quote', label: 'As something somebody said' },
          { name: 'hand', label: 'By hand' },
        ],
        default: 'plain',
      },
      align,
    },
    starts: ['text'],
    about: ['fill.text'],
  },
  'own/picture': {
    version: 1,
    name: 'Picture',
    says: 'One photograph.',
    fill: {
      picture: picture('Which photo?', true),
      says: { kind: 'text', ask: 'A line under the photo', max: 200 },
      alt: { kind: 'text', ask: 'What is on it, for people who can’t see it', max: 200 },
      to: { kind: 'link', ask: 'Where does a tap lead?' },
    },
    look: {
      shape: {
        kind: 'choice',
        label: 'Shape',
        options: [
          { name: 'own', label: 'As it is' },
          { name: 'square', label: 'Square' },
          { name: 'tall', label: 'Tall' },
          { name: 'wide', label: 'Wide' },
          { name: 'round', label: 'Round' },
        ],
        default: 'own',
      },
      // the part that shows when the shape cuts it: the middle in hundredths, and how close
      x: { kind: 'number', label: 'From the left', min: 0, max: 100, default: 50 },
      y: { kind: 'number', label: 'From the top', min: 0, max: 100, default: 50 },
      close: { kind: 'number', label: 'Closer', min: 100, max: 400, default: 100 },
    },
    starts: ['picture'],
    about: ['fill.says', 'fill.alt'],
  },
  'own/pictures': {
    version: 1,
    name: 'Pictures',
    says: 'Several photographs together.',
    fill: {
      pictures: {
        kind: 'list',
        max: 60,
        of: {
          kind: 'group',
          fields: {
            picture: picture('Which photo?', true),
            says: { kind: 'text', ask: 'A line under it', max: 200 },
          },
        },
      },
    },
    look: {
      way: {
        kind: 'choice',
        label: 'Lie',
        options: [
          { name: 'wall', label: 'As a wall' },
          { name: 'two', label: 'Two beside each other' },
          { name: 'strip', label: 'As a strip to swipe' },
          { name: 'one', label: 'One under another' },
        ],
        default: 'wall',
      },
    },
    starts: ['pictures'],
    about: ['fill.pictures.*.says'],
  },
  'own/cut': {
    version: 1,
    name: 'Cut out',
    says: 'One thing cut out of a photograph, without its ground.',
    fill: {
      picture: { kind: 'file', of: 'cut', ask: 'Which thing?', need: true },
      alt: { kind: 'text', ask: 'What is it?', max: 200 },
    },
    look: {
      size: { kind: 'number', label: 'Size', min: 20, max: 100, default: 70 },
      turn: { kind: 'number', label: 'Turned', min: -45, max: 45, default: 0 },
    },
    starts: ['picture'],
    about: ['fill.alt'],
  },
  'own/ink': {
    version: 1,
    name: 'Drawing',
    says: 'Something drawn by hand, on the screen or on paper.',
    fill: {
      // drawn on paper: a see-through picture. Drawn here: the lines themselves, on a sheet 1000 wide
      picture: { kind: 'file', of: 'ink', ask: 'A drawing on paper' },
      tall: { kind: 'number', min: 50, max: 4000, default: 600 },
      lines: {
        kind: 'list',
        max: 400,
        of: {
          kind: 'group',
          fields: {
            pen: {
              kind: 'choice',
              label: 'Pen',
              options: [
                { name: 'fine', label: 'Fine' },
                { name: 'brush', label: 'Brush' },
                { name: 'marker', label: 'Marker' },
              ],
              default: 'fine',
            },
            // one of the page's five colours, 0 to 4, so a repainted page repaints its drawings
            colour: { kind: 'number', min: 0, max: 4, default: 2 },
            // "x y x y …", whole numbers
            path: { kind: 'long_text', ask: 'The line', max: 6000 },
          },
        },
      },
      alt: { kind: 'text', ask: 'What is it?', max: 200 },
    },
    look: { own: { kind: 'boolean', label: 'Keep its own colour', default: true } },
    starts: [],
    about: ['fill.alt'],
  },
  'own/link': {
    version: 1,
    name: 'Link',
    says: 'One way to somewhere else.',
    fill: {
      to: { kind: 'link', ask: 'Where does it lead?', need: true },
      says: { kind: 'text', ask: 'What does it say?', max: 80, need: true },
      note: { kind: 'text', ask: 'A few words about it', max: 200 },
      picture: picture('A picture for it'),
    },
    look: {
      as: {
        kind: 'choice',
        label: 'Looks like',
        options: [
          { name: 'line', label: 'A line of words' },
          { name: 'button', label: 'A button' },
          { name: 'card', label: 'A card with its picture' },
        ],
        default: 'button',
      },
      align,
    },
    starts: ['to', 'says'],
    about: ['fill.says', 'fill.note'],
  },
  'own/links': {
    version: 1,
    name: 'Links',
    says: 'Everywhere else you are.',
    fill: {
      // usually { "$from": "facts/links" }
      links: {
        kind: 'list',
        max: 20,
        of: {
          kind: 'group',
          fields: {
            to: { kind: 'link', ask: 'Where does it lead?', need: true },
            says: { kind: 'text', ask: 'What does it say?', max: 80, need: true },
          },
        },
      },
    },
    look: {
      as: {
        kind: 'choice',
        label: 'Looks like',
        options: [
          { name: 'lines', label: 'Lines' },
          { name: 'buttons', label: 'Buttons' },
          { name: 'words', label: 'Words in one row' },
        ],
        default: 'lines',
      },
    },
    starts: ['links'],
    about: ['fill.links.*.says'],
  },
  'own/list': {
    version: 1,
    name: 'List',
    says: 'One of your lists, plainly: names, prices, times.',
    fill: {
      title: { kind: 'text', ask: 'What is this a list of?', max: 80 },
      // almost always { "$from": "lists/l_…", "as": "own" }: then a price changed once changes everywhere
      items: {
        kind: 'list',
        max: 60,
        of: {
          kind: 'group',
          fields: {
            name: { kind: 'text', ask: 'What is it?', max: 120, need: true },
            note: { kind: 'text', ask: 'A few words about it', max: 300 },
            price: { kind: 'text', ask: 'What does it cost?', max: 24 },
            when: { kind: 'text', ask: 'When?', max: 60 },
            count: { kind: 'number', ask: 'How many?', min: 0, max: 9999 },
            picture: picture('A photo of it'),
            link: { kind: 'link', ask: 'Where does it lead?' },
            off: { kind: 'boolean', label: 'Sold out', default: false },
          },
        },
      },
    },
    look: {
      as: {
        kind: 'choice',
        label: 'Looks like',
        options: [
          { name: 'lines', label: 'Lines' },
          { name: 'pictures', label: 'With its pictures' },
          { name: 'days', label: 'By when' },
          { name: 'columns', label: 'In two columns' },
        ],
        default: 'lines',
      },
    },
    starts: ['items'],
    about: [
      'fill.title',
      'fill.items.*.name',
      'fill.items.*.note',
      'fill.items.*.price',
      'fill.items.*.when',
    ],
  },
  'own/player': {
    version: 1,
    name: 'Song or film',
    says: 'A song or a film from somewhere else. It plays after a tap.',
    fill: {
      // or { "$from": "facts/song" } for the whole fill's fields
      link: { kind: 'link', ask: 'The link to it', need: true },
      title: { kind: 'text', ask: 'What is it called?', max: 120, need: true },
      by: { kind: 'text', ask: 'Who made it?', max: 120 },
      cover: picture('Its cover'),
      why: { kind: 'text', ask: 'Why this one?', max: 200 },
    },
    look: {
      as: {
        kind: 'choice',
        label: 'Looks like',
        options: [
          { name: 'sleeve', label: 'Its sleeve' },
          { name: 'line', label: 'One line' },
          { name: 'wide', label: 'A wide picture' },
        ],
        default: 'sleeve',
      },
    },
    starts: ['link', 'title'],
    about: ['fill.title', 'fill.by', 'fill.why'],
  },
  'own/sound': {
    version: 1,
    name: 'Sound',
    says: 'Something recorded: a voice, a street, a kettle.',
    fill: {
      sound: { kind: 'file', of: 'sound', ask: 'Record it', need: true },
      says: { kind: 'text', ask: 'What do we hear?', max: 120 },
    },
    look: {},
    starts: ['sound'],
    about: ['fill.says'],
  },
  'own/facts': {
    version: 1,
    name: 'Hours and place',
    says: 'When, where and how to reach you, from your facts.',
    // the facts themselves live in page.facts, never here
    fill: { title: { kind: 'text', ask: 'What should stand above it?', max: 80 } },
    look: {
      hours: { kind: 'boolean', label: 'Hours', default: true },
      place: { kind: 'boolean', label: 'Address', default: true },
      phone: { kind: 'boolean', label: 'Phone', default: true },
      mail: { kind: 'boolean', label: 'Mail', default: true },
    },
    starts: [],
    about: ['fill.title'],
  },
  'own/day': {
    version: 1,
    name: 'A day',
    says: 'One day: what happened, where, with whom.',
    fill: {
      day: { kind: 'date', ask: 'Which day?' },
      title: { kind: 'text', ask: 'What was it?', max: 120, need: true },
      text: { kind: 'long_text', ask: 'What happened?', max: 2000 },
      place: { kind: 'text', ask: 'Where?', max: 120 },
      people: { kind: 'text', ask: 'With whom?', max: 200 },
      pictures: {
        kind: 'list',
        max: 12,
        of: {
          kind: 'group',
          fields: {
            picture: picture('A photo of that day', true),
            says: { kind: 'text', ask: 'A line under it', max: 200 },
          },
        },
      },
      to: { kind: 'link', ask: 'Does it lead somewhere?' },
    },
    look: {},
    starts: ['title'],
    about: ['fill.title', 'fill.text', 'fill.place', 'fill.people'],
  },
  'own/met': {
    version: 1,
    name: 'People I met',
    says: 'The people you met, each with their line. Only those you said yes to.',
    // the meetings themselves come with the page, never from here
    fill: { title: { kind: 'text', ask: 'What should stand above it?', max: 80 } },
    look: {
      as: {
        kind: 'choice',
        label: 'Looks like',
        options: [
          { name: 'cards', label: 'Cards' },
          { name: 'lines', label: 'Lines' },
        ],
        default: 'cards',
      },
    },
    starts: [],
    about: ['fill.title'],
  },
};

/** Each under its own name. */
export const ownRecords: Record<string, OwnRecord> = Object.fromEntries(
  Object.entries(records).map(([key, one]) => [key, { key: key as OwnRecord['key'], ...one }]),
);
