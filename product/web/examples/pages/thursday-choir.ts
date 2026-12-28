import { example, items, look } from '../make.ts';

export const thursdayChoir = example('thursday-choir', 'Sings on Thursdays, looks for basses', {
  kind: 'organisation',
  name: 'The Thursday Choir',
  line: 'Twenty-three people, one key, no audition.',
  gift: {
    to: 'the choir',
    from: 'the bakery next door',
    words: 'We hear you every week.',
  },
  look: look(['#c9d8f0', '#ffffff', '#2a1b4a', '#d6361f', '#f6c445'], 'serif'),
  facts: {
    for: ['Singing along', 'A concert'],
    loves: ['singing', 'soup', 'old hymns', 'new hymns'],
    place: { words: 'The old school\nLlanrwst', city: 'Llanrwst', country: 'GB' },
    mail: 'choir@example.com',
  },
  lists: [
    {
      id: 'l_next',
      name: 'Next',
      items: items([
        { when: '7 January', name: 'First Thursday of the year', note: 'We sing what we remember' },
        { when: '14 January', name: 'New people’s evening', note: 'There is soup' },
        { when: '27 March', name: 'Concert in the old school', note: 'Bring your own chair' },
      ]),
    },
  ],
  bands: [
    {
      way: 'one',
      things: [
        {
          is: 'own/title',
          fill: { text: 'We need two basses' },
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
            text: 'You needn’t read music. You need a low voice, or a cold that lasts until March.',
          },
          look: { as: 'lead' },
        },
        {
          is: 'own/list',
          fill: { items: { $from: 'lists/l_next', as: 'own' } },
          look: { as: 'days' },
        },
      ],
    },
    {
      way: 'one',
      ground: { sort: 'plain', is: 'accent' },
      things: [
        {
          is: 'own/title',
          fill: { text: 'Thursdays, half past seven', under: { $from: 'line' } },
          look: { size: 'big' },
        },
      ],
    },
  ],
});
