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
