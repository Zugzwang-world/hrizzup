import type { Own } from './limits.ts';
import type { ElementRecord, Fields } from './record.ts';

/**
 * Our own things, as records like any element's, so the builder's drawer, the check and an AI read them the same way. Unlike an
 * element's, a field that isn't listed here is let through, so a new idea for an own thing is a line here and never a new format.
 */
const text = (ask: string, max: number) => ({ kind: 'text', ask, max }) as const;
const long = (ask: string, max: number) => ({ kind: 'long_text', ask, max }) as const;
const file = (of: 'picture' | 'sound', ask: string) => ({ kind: 'file', of, ask }) as const;
const link = (ask: string) => ({ kind: 'link', ask }) as const;

/** `size` is in px on a phone. */
const words: Fields = { size: { kind: 'number', min: 8, max: 400 } };

const own = (
  key: Own,
  name: string,
  fill: Fields,
  starts: string[],
  look: Fields = {},
): ElementRecord => ({
  key,
  version: 1,
  plug: 1,
  name,
  says: name,
  remix: 'all',
  fill,
  look,
  starts,
});

export const ownRecords: { [is in Own]: ElementRecord } = {
  'own/title': own('own/title', 'The title', { words: text('What does it say?', 200) }, ['words'], {
    ...words,
    way: { kind: 'text', max: 40 },
    set: { kind: 'text', max: 40 },
    ink: { kind: 'colour' },
    shade: { kind: 'colour' },
  }),
  'own/words': own(
    'own/words',
    'The words',
    { words: long('What do you want to say?', 8000) },
    ['words'],
    words,
  ),
  'own/picture': own(
    'own/picture',
    'The picture',
    { picture: file('picture', 'Which picture?'), says: text('What is on it?', 300) },
    ['picture'],
  ),
  'own/pictures': own(
    'own/pictures',
    'The pictures',
    {
      pictures: {
        kind: 'list',
        max: 60,
        of: {
          kind: 'group',
          fields: { picture: file('picture', 'Which picture?'), says: text('What is on it?', 300) },
        },
      },
    },
    ['pictures'],
  ),
  'own/cut': own(
    'own/cut',
    'The cut-out',
    { cut: file('picture', 'Which picture?'), says: text('What is it?', 300) },
    ['cut'],
  ),
  'own/ink': own(
    'own/ink',
    'The drawing',
    { ink: file('picture', 'Which drawing?'), says: text('What is it?', 300) },
    [],
  ),
  'own/link': own(
    'own/link',
    'The link',
    {
      to: link('Where does it lead?'),
      says: text('What should it say?', 120),
      picture: file('picture', 'A picture for it?'),
    },
    ['to'],
  ),
  'own/links': own(
    'own/links',
    'The links',
    {
      links: {
        kind: 'list',
        max: 20,
        of: {
          kind: 'group',
          fields: { to: link('Where does it lead?'), says: text('What should it say?', 120) },
        },
      },
    },
    ['links'],
  ),
  'own/player': own(
    'own/player',
    'The song',
    {
      link: link('Which song or film?'),
      title: text('What is it called?', 200),
      by: text('Who is it by?', 200),
      cover: file('picture', 'Its sleeve?'),
    },
    ['link'],
  ),
  'own/sound': own(
    'own/sound',
    'The sound',
    { sound: file('sound', 'Which sound?'), says: text('What is it?', 300) },
    ['sound'],
  ),
  /** `show` names the facts it shows; left out, it shows all it can. */
  'own/facts': own(
    'own/facts',
    'The facts',
    { show: { kind: 'list', max: 4, of: { kind: 'text', max: 20 } } },
    [],
  ),
  'own/day': own(
    'own/day',
    'The day',
    {
      day: { kind: 'date', ask: 'Which day?' },
      place: text('Where?', 120),
      words: long('What happened?', 8000),
      pictures: {
        kind: 'list',
        max: 60,
        of: {
          kind: 'group',
          fields: { picture: file('picture', 'Which picture?'), says: text('What is on it?', 300) },
        },
      },
    },
    ['day'],
  ),
  'own/met': own('own/met', 'People I met', {}, []),
};

/** The facts `own/facts` can show, in the order it shows them. Hidden one by one as `thingId/<name>`. */
export const SHOWN_FACTS = ['hours', 'place', 'phone', 'mail'] as const;
export type ShownFact = (typeof SHOWN_FACTS)[number];
