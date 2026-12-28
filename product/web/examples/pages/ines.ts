import { example, items, look } from '../make.ts';

export const ines = example('ines', 'Teaches Portuguese in Porto', {
  kind: 'person',
  name: 'Inês Falcão',
  line: 'Portuguese for people who have just arrived',
  look: look(['#f4b3c2', '#fff4ef', '#10382c', '#c4321c', '#10382c'], 'news'),
  facts: {
    for: ['A first lesson', 'A conversation once a week'],
    loves: ['languages', 'trams', 'crosswords', 'bread'],
    place: { words: 'Any café in Porto, or by video', city: 'Porto', country: 'PT' },
    mail: 'ines@example.com',
  },
  lists: [
    {
      id: 'l_words',
      name: 'Words for your first week',
      items: items([
        { name: 'Pois.', note: 'Yes, well, go on. Say it while the other person is talking.' },
        { name: 'Olhe!', note: 'Look. How to call a waiter and stay polite.' },
        { name: 'Se faz favor', note: 'Please, on this side of the ocean.' },
        { name: 'Um cimbalino', note: 'An espresso. Only in Porto, and they’ll smile.' },
        { name: 'Desenrascar', note: 'To get out of a mess with whatever is at hand.' },
        { name: 'Logo', note: 'Later today. Never this minute.' },
      ]),
    },
    {
      id: 'l_free',
      name: 'Free this week',
      items: items([
        { when: 'Tuesday', name: '18:00', note: 'by video' },
        { when: 'Wednesday', name: '09:30', note: 'the café with the green door' },
        { when: 'Saturday', name: '11:00', note: 'a walk, bring shoes' },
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
            text: 'Com licença',
            under: 'Excuse me, may I get past. The first thing you need on a tram.',
          },
          look: { size: 'huge' },
        },
      ],
    },
    {
      way: 'side',
      wide: 2,
      things: [
        {
          is: 'own/words',
          fill: {
            text: 'I’m Inês. I teach Portuguese to people who have just arrived.',
          },
          look: { as: 'lead' },
        },
        {
          is: 'own/words',
          fill: {
            text: 'Forty minutes, a coffee, and one thing you have to do that week: the doctor, the landlord, a neighbour’s birthday. We practise that and nothing else. Then you go and do it.\n\nThe grammar comes when you ask for it. You will.',
          },
        },
      ],
    },
    {
      way: 'side',
      wide: 2,
      ground: { sort: 'plain', is: 'ink' },
      things: [
        {
          is: 'own/title',
          fill: {
            text: 'Six words for your first week',
            under: 'Look one up, turn it over. If you hear one I forgot, write it down for me.',
          },
          look: { size: 'big' },
        },
        {
          is: 'small/words-only-we-use',
          fill: {
            words: {
              label: 'First week',
              blank: 'Not in here. Ask on the tram.',
              found: 'The nod you give a neighbour whose name you never caught',
            },
            cards: { $from: 'lists/l_words', as: 'cards' },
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
          fill: { title: 'Free this week', items: { $from: 'lists/l_free', as: 'own' } },
          look: { as: 'days' },
        },
        {
          is: 'own/words',
          fill: {
            text: 'The first lesson is a present. After that it’s €22, or €15 if you’re studying or looking for work. Write to me in any language. I’ll answer in Portuguese, slowly.',
          },
        },
      ],
    },
  ],
});
