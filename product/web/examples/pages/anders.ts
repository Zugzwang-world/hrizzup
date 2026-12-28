import { example, items, look } from '../make.ts';

export const anders = example('anders', 'Mends radios nobody else will', {
  kind: 'person',
  name: 'Anders mends radios',
  line: 'Forty-one years at the shipyard, and now this.',
  gift: {
    to: 'Anders',
    from: 'Liv',
    words: 'So people stop ringing at supper.',
    day: '2026-12-24',
  },
  look: look(['#1f3a34', '#f0e4c8', '#f3ead6', '#ff8a3d', '#e8c25a'], 'typewriter', {
    light: 'dusk',
  }),
  facts: {
    for: ['A radio that hums', 'A radio that doesn’t'],
    loves: ['radios', 'ships', 'rye bread', 'silence'],
    place: { words: 'The blue garage\nAarhus', city: 'Aarhus', country: 'DK' },
    mail: 'anders@example.com',
  },
  lists: [
    {
      id: 'l_bench',
      name: 'On the bench',
      items: items([
        { name: 'Kitchen radio, 1958', note: 'Hums. Everybody hums.', when: 'Soon' },
        { name: 'Ship’s receiver, 1961', note: 'Works. I just like it here.', when: 'Never' },
        { name: 'Portable, orange', note: 'Dropped in a lake, says it wasn’t', when: 'Sunday' },
        { name: 'Radiogram from Aunt Else', note: 'Waits for a valve from Riga', when: 'Spring' },
      ]),
    },
  ],
  bands: [
    {
      way: 'one',
      things: [
        {
          is: 'own/title',
          fill: { text: { $from: 'name' }, under: { $from: 'line' } },
          look: { size: 'big' },
        },
      ],
    },
    {
      way: 'side',
      wide: 2,
      things: [
        {
          is: 'own/list',
          fill: { title: 'On the bench', items: { $from: 'lists/l_bench', as: 'own' } },
          look: { as: 'days' },
        },
        {
          is: 'own/words',
          fill: {
            text: 'I don’t take money. I take coffee, screws, and stories about the radio: whose it was, where it stood, what they listened to.\n\nBring the back plate too. People always forget the back plate.',
          },
        },
      ],
    },
    {
      way: 'one',
      edge: 'window',
      air: 'close',
      things: [
        {
          is: 'small/home-on-the-dial',
          fill: {
            words: {
              rule: 'Turn slowly',
              quiet: 'Take your time. It has.',
              gapname: 'The garage',
              gapplace: 'Aarhus, behind the blue door',
              gaphears: 'A soldering iron, rain on tin, and somebody not saying anything.',
              cassette: 'Liv, 1994, singing',
            },
            stations: [
              {
                id: 's_1',
                name: 'Aunt Else',
                place: 'Her sitting room, 1962',
                hears: 'Dance music, and her telling the dog who is singing.',
              },
              {
                id: 's_2',
                name: 'The kitchen',
                place: 'Third floor, 1958',
                hears: 'The news at noon. Nobody was allowed to chew.',
              },
              {
                id: 's_3',
                name: 'The ship',
                place: 'North of Skagen, 1961',
                hears: 'The weather for places they had already left.',
              },
              {
                id: 's_4',
                name: 'The orange one',
                place: 'A lake. They say it wasn’t.',
                hears: 'Football, then water.',
              },
            ],
          },
        },
      ],
    },
    {
      way: 'one',
      ground: { sort: 'plain', is: 'accent' },
      things: [
        {
          is: 'own/title',
          fill: { text: 'Not between six and seven. We eat.' },
          look: { size: 'normal' },
        },
      ],
    },
  ],
});
