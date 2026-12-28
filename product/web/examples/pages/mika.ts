import { bee, house, inked, knot, moped, octopus, paper, trombone } from '../drawings.ts';
import { example, items, type Lines, look } from '../make.ts';

type Ground = 'ground' | 'paper' | 'ink' | 'accent' | 'second';

/** One day of the week is one stripe across the page. The drawing changes sides every day. */
const day = (
  is: Ground,
  turned: boolean,
  draws: typeof bee,
  name: string,
  text: string,
  under: string,
): Lines => {
  const drawing = { is: 'own/ink', fill: is === 'ink' ? inked(draws, 1) : draws };
  const words = [
    { is: 'own/title', span: 2 as const, fill: { text, under }, look: { size: 'big' } },
  ];
  return {
    way: 'side',
    wide: 3,
    title: name,
    ground: { sort: 'plain', is },
    things: turned ? [drawing, ...words] : [...words, drawing],
  };
};

export const mika = example(
  'mika',
  'Studies geology, and everything else',
  {
    kind: 'person',
    name: 'Mika',
    line: 'I study geology. This is what I do instead.',
    look: look(['#d9caf7', '#fff8e6', '#24104a', '#ff7a45', '#c9f05e'], 'round'),
    facts: {
      for: ['A trombonist', 'Honey, in July', 'Any other reason not to write an essay'],
      loves: ['bees', 'trombone', 'finnish', 'octopuses', 'knots', 'mopeds', 'geology'],
      place: { words: 'The library, second floor\nTartu', city: 'Tartu', country: 'EE' },
      mail: 'mika@example.com',
    },
    lists: [
      {
        id: 'l_was',
        name: 'What I was last year',
        items: items([
          { name: 'A juggler', note: 'Three balls. Four was too many.' },
          { name: 'A sourdough person', note: 'It died.' },
          { name: 'Nearly a poet', note: 'One poem.' },
          { name: 'A birdwatcher', note: 'It was mostly the same duck.' },
          { name: 'Good at chess', note: 'For a week.' },
          { name: 'In a choir', note: 'They were kind about it.' },
        ]),
      },
    ],
    bands: [
      {
        way: 'one',
        things: [
          {
            is: 'own/title',
            fill: { text: 'This week I’m …', under: { $from: 'line' } },
            look: { size: 'big' },
          },
        ],
      },
      day(
        'second',
        false,
        bee,
        'Monday',
        'a beekeeper',
        'Two hives on the roof of the chemistry building. Eleven stings so far, and I had earned nine of them.',
      ),
      day(
        'accent',
        true,
        trombone,
        'Tuesday',
        'a trombonist',
        'The neighbours asked for a timetable, so I gave them one. They would like a shorter one.',
      ),
      day(
        'paper',
        false,
        house,
        'Wednesday',
        'learning Finnish',
        'It has fifteen cases and I know four. I can say that I am in a house, and that I am coming out of it.',
      ),
      day(
        'ink',
        true,
        octopus,
        'Thursday',
        'reading about octopuses',
        'They have three hearts, and one of them stops when they swim. So they would rather walk.',
      ),
      day(
        'ground',
        false,
        knot,
        'Friday',
        'tying knots',
        'A bowline, behind my back, in four seconds. Nobody has needed one yet.',
      ),
      day(
        'second',
        true,
        moped,
        'Saturday',
        'mending a moped',
        'With my aunt. She mends it. I hold the lamp and pass things that turn out to be the wrong things.',
      ),
      day(
        'paper',
        false,
        paper,
        'Sunday',
        'writing my essay',
        'It is about slate. I have got as far as the number.',
      ),
      {
        way: 'one',
        things: [
          {
            is: 'own/list',
            fill: { title: 'What I was last year', items: { $from: 'lists/l_was', as: 'own' } },
            look: { as: 'columns' },
          },
        ],
      },
      {
        way: 'one',
        ground: { sort: 'plain', is: 'accent' },
        things: [
          {
            is: 'own/title',
            fill: {
              text: 'Tell me what you’re in the middle of.',
              under: 'It will probably be next week.',
            },
            look: { size: 'normal' },
          },
        ],
      },
    ],
  },
  [],
  [
    { word: 'band', name: 'For the band', bands: [1, 3, 10] },
    { word: 'professor', name: 'For my professor', bands: [1, 8] },
    { word: 'aunt', name: 'For my aunt', bands: [1, 7, 9] },
    { word: 'bees', name: 'For the beekeepers', bands: [1, 2, 10] },
    { word: 'summer', name: 'For a summer job', bands: [1, 4, 6] },
  ],
);
