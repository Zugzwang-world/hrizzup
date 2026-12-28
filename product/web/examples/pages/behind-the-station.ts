import { example, items, look } from '../make.ts';

export const behindTheStation = example('behind-the-station', 'A football club that loses nicely', {
  kind: 'organisation',
  name: 'Behind the Station Football Club',
  line: 'Fourteen players. Eleven on a good Saturday.',
  look: look(['#6b0f2b', '#f6efe4', '#fbeee0', '#9ad4f5', '#f4b942'], 'narrow'),
  facts: {
    for: ['Being our goalkeeper', 'Playing on a Tuesday', 'Oranges at half time'],
    loves: ['football', 'losing well', 'mud', 'oranges'],
    place: { words: 'The field behind the station', city: 'Derby', country: 'GB' },
    mail: 'club@example.com',
  },
  lists: [
    {
      id: 'l_was',
      name: 'How it went',
      items: items([
        {
          name: 'The Brickworks',
          note: 'Four of them were very good goals.',
          price: '0 : 7',
          when: '13 Dec',
        },
        {
          name: 'St Mary’s Dads',
          note: 'Dave scored. Twice, once for us.',
          price: '1 : 4',
          when: '29 Nov',
        },
        { name: 'Canalside', note: 'We still talk about it.', price: '2 : 2', when: '15 Nov' },
        {
          name: 'The Postmen',
          note: 'They brought eleven. We brought nine.',
          price: '0 : 3',
          when: '1 Nov',
        },
      ]),
    },
    {
      id: 'l_next',
      name: 'What’s next',
      items: items([
        {
          name: 'Training',
          note: 'Whoever comes. Boots, or shoes you don’t like.',
          when: 'Tuesday, 7 pm',
        },
        {
          name: 'At home to the Brickworks',
          note: 'The pitch slopes. We take downhill first.',
          when: '10 January',
        },
        { name: 'The big raffle', note: 'First prize is a ham.', when: '17 January' },
      ]),
    },
  ],
  bands: [
    {
      way: 'one',
      things: [
        {
          is: 'own/title',
          fill: {
            text: '0 : 7',
            under: 'Behind the Station Football Club. Training is on Tuesday.',
          },
          look: { size: 'huge' },
        },
      ],
    },
    {
      way: 'side',
      wide: 2,
      ground: { sort: 'plain', is: 'accent' },
      things: [
        {
          is: 'own/words',
          fill: {
            text: 'You need two hands. We have gloves.\n\nOurs moved to Portugal in September. He sends a card after every game. He says he isn’t reading the scores, but he is.',
          },
          look: { as: 'lead' },
        },
        {
          is: 'small/tear-one-off',
          fill: {
            notes: [
              {
                id: 'n_1',
                head: 'GOALKEEPER WANTED',
                text: 'Two hands are enough. We have gloves. Tuesdays at seven, Saturdays till it’s over.',
                strip: 'Goalkeeper, Tuesday, 7 pm',
              },
              {
                id: 'n_2',
                head: 'ORANGES',
                text: 'Somebody who cuts them at half time. You needn’t like football.',
                strip: 'Oranges, Saturday',
              },
            ],
            back: {
              head: 'STILL READING?',
              text: 'Then you have patience. That’s most of goalkeeping.',
              strip: 'I have patience',
            },
            words: { hello: 'Hello. I have two hands.' },
          },
        },
      ],
    },
    {
      way: 'side',
      wide: 2,
      things: [
        {
          is: 'own/list',
          fill: { title: 'What’s next', items: { $from: 'lists/l_next', as: 'own' } },
          look: { as: 'days' },
        },
        {
          is: 'own/list',
          fill: { title: 'How it went', items: { $from: 'lists/l_was', as: 'own' } },
          look: { as: 'days' },
        },
      ],
    },
    {
      way: 'one',
      ground: { sort: 'plain', is: 'second' },
      things: [
        {
          is: 'own/title',
          fill: {
            text: 'You don’t have to be good. Look at the scores.',
            under: 'Fourteen of us: two teachers, a dentist, a baker, three people called Dave.',
          },
          look: { size: 'normal' },
        },
      ],
    },
    {
      way: 'one',
      things: [{ is: 'own/facts', fill: { title: 'Where we lose' }, look: { phone: false } }],
    },
  ],
});
