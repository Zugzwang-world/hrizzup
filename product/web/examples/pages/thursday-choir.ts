import { example, items, look } from '../make.ts';

/** A song of eight bars in four voices, written for this page: nobody else's tune. */
const song = {
  id: 'p_soup',
  name: 'We have the soup',
  speed: 76,
  key: 1,
  sheet: 'notes',
  words:
    'No-bo-dy sings | low e-nough here. | Some-bo-dy’s cold | may-be is near. | Bring us your voice | or just your cold. | We have the soup, | the chairs are old.',
  parts: [
    {
      id: 'v_1',
      name: 'Soprano',
      notes:
        'G4 A4 B4 B4 | C5 B4 A4 A4 | B4 A4 G4 F#4 | G4 A4 F#4 G4 | D5 D5 E5 D5 | C5 B4 A4 A4 | B4 C5 B4 G4 | A4 A4 F#4 G4',
    },
    {
      id: 'v_2',
      name: 'Alto',
      notes:
        'D4 D4 D4 E4 | E4 D4 D4 F#4 | G4 D4 E4 D4 | D4 E4 D4 D4 | G4 A4 G4 F#4 | E4 D4 E4 F#4 | G4 G4 G4 E4 | E4 D4 D4 D4',
    },
    {
      id: 'v_3',
      name: 'Tenor',
      notes:
        'B3 A3 B3 B3 | G3 G3 F#3 A3 | D4 A3 B3 A3 | B3 C4 C4 B3 | B3 D4 B3 B3 | G3 G3 C4 A3 | D4 E4 D4 B3 | C4 A3 C4 B3',
    },
    {
      id: 'v_4',
      name: 'Bass',
      notes:
        'G3 F#3 G3 E3 | C3 B2 D3 D3 | G3 F#3 E3 D3 | B2 A2 D3 G2 | G3 F#3 E3 B2 | C3 B2 A2 D3 | G3 E3 D3 E3 | C3 D3 D3 G2',
    },
  ],
  slip: 'Can you read this? Then you’re too close to the tenors.',
  slipBy: 'Gwen, alto',
};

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
      edge: 'window',
      air: 'close',
      things: [
        {
          is: 'small/the-altos-again',
          fill: {
            words: { board: 'Thursday', missing: 'Yours, if it’s a low one' },
            days: [{ id: 'd_1', day: 'Thu', at: '19:30', note: 'A cup of your own' }],
            pieces: [song],
            marks: [
              {
                id: 'm_1',
                piece: 'We have the soup',
                bar: 4,
                say: 'Basses?',
                means: 'This is where we look at two empty chairs.',
              },
              {
                id: 'm_2',
                piece: 'We have the soup',
                bar: 7,
                say: 'smile',
                means: 'One can hear it.',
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
          fill: { text: 'Thursdays, half past seven', under: { $from: 'line' } },
          look: { size: 'big' },
        },
      ],
    },
  ],
});
