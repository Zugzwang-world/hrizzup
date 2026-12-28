import { emptyPage } from '@hrizzup/page';
import { example, look } from '@/examples/make.ts';

/**
 * Pages nobody makes, to try every sheet on: one that says as much as a page can hold, and one with nothing but a name. They stand
 * at `/print/…?of=fullest` and `?of=emptiest` wherever the sandbox does.
 */
const LONG = 'The Society for Keeping Small Boats, Old Bridges and Slow Afternoons above Water';
const day = (from: string, to: string): [string, string][] => [
  [from, '12:30'],
  ['14:15', to],
];

export const fullest = example('fullest', 'Everything a page can say', {
  kind: 'organisation',
  name: LONG,
  line: 'We mend what floats, paint what rusts, and sit down when the light is good. Everybody is welcome who can hold a brush, a rope or a cup of tea, and nobody has to be good at any of it before they come to us.',
  look: look(['#1f3a34', '#f4efe3', '#fffdf6', '#f0a33a', '#c9d8f0'], 'typewriter'),
  facts: {
    for: [
      'A boat that has been lying under a tarpaulin for longer than you want to say',
      'A bridge nobody feels responsible for',
      'An afternoon with nothing in it at all',
    ],
    place: {
      words:
        'The old customs house, second floor\nBehind the grain store, through the yard\n14 Harbour Street West\n9712 AB Oosterwijtwerd\nThe Netherlands',
    },
    hours: {
      zone: 'Europe/Amsterdam',
      week: [
        day('08:00', '17:00'),
        day('08:30', '17:30'),
        day('09:00', '18:00'),
        day('09:30', '18:30'),
        day('10:00', '19:00'),
        day('10:30', '19:30'),
        day('11:00', '20:00'),
      ],
    },
    phone: '+31 50 555 01 99, extension 4021',
    mail: 'the-secretary-of-the-society@small-boats-and-old-bridges.example.com',
  },
  lists: [
    {
      id: 'l_fullest1',
      name: 'What is on',
      items: Array.from({ length: 14 }, (_, at) => ({
        id: `i_full${at}`,
        name: `Evening number ${at + 1}, about ropes, knots and what they are good for`,
        note: 'Bring gloves, a lamp, and something to sit on. We begin when it gets dark and stop when the tea is gone.',
        when: `Sat ${at + 1} March, 18:30`,
        price: '€12.50 each',
      })),
    },
  ],
  bands: [
    {
      way: 'one',
      things: [
        { is: 'own/title', fill: { text: 'Hold this rope for a moment, please' } },
        {
          is: 'own/words',
          fill: {
            text: 'Nobody here was born knowing how to caulk a hull. You stand beside somebody who does, you hold what they hand you, and one day somebody stands beside you and you find that you are explaining it to them.',
          },
        },
        {
          is: 'own/ink',
          fill: {
            tall: 500,
            alt: 'A boat',
            lines: [
              {
                id: 'k_1',
                path: '100 300 900 300 760 420 240 420 100 300',
                pen: 'marker',
                colour: 2,
              },
              { id: 'k_2', path: '500 300 500 60 760 280 500 280', pen: 'brush', colour: 3 },
            ],
          },
        },
        {
          is: 'own/list',
          fill: { title: 'What is on', items: { $from: 'lists/l_fullest1', as: 'own' } },
        },
        { is: 'own/facts', fill: {} },
      ],
    },
    {
      way: 'grid',
      things: ['roaddesert000000', 'roadsmile0000000', 'roadtwo000000000', 'roadwings0000000'].map(
        (id) => ({ is: 'own/picture', fill: { picture: `f_${id}`, alt: 'A dinosaur' } }),
      ),
    },
  ],
});

export const emptiest = example('emptiest', 'Nothing but a name', {
  kind: 'person',
  name: 'Bo',
  line: '',
  look: emptyPage('person', '').look,
  bands: [],
});
