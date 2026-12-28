import type { FileFacts } from '@hrizzup/page';
import { lent } from '../lent.ts';
import { example, look } from '../make.ts';
import { pictures } from '../pictures.ts';

const drawing = (picture: FileFacts, name: string, price: string, hours: number, note: string) => ({
  id: `d_${picture.id.slice(5, 11)}`,
  name,
  pic: lent(picture).id,
  price,
  hours,
  note,
});

export const hana = example('hana', 'Tattooist in Brno', {
  kind: 'person',
  name: 'Hana draws on people',
  line: 'Tattoos after old drawings. Brno, by appointment.',
  look: look(['#e6b795', '#f3d3bb', '#1b1311', '#9c2317', '#3c4a3d'], 'slab', { hand: 'zeyada' }),
  facts: {
    for: ['A tattoo', 'A cover-up'],
    loves: ['ink', 'insects', 'woodcuts', 'night trains'],
    place: { words: 'Second courtyard, first floor\nBrno', city: 'Brno', country: 'CZ' },
    mail: 'hana@example.com',
  },
  bands: [
    {
      way: 'side',
      wide: 2,
      things: [
        {
          is: 'own/title',
          fill: { text: { $from: 'name' }, under: { $from: 'line' } },
          look: { size: 'big' },
        },
        {
          is: 'own/picture',
          fill: {
            picture: pictures.inkDragon.id,
            alt: 'A dragon coiled round an upright sword, in thin black lines',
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
          is: 'small/one-of-each',
          fill: {
            money: 'Kč',
            words: {
              top: 'Free to take. Each is drawn on one person, then it’s gone.',
              never: 'Your ex. Not even small.',
              pad: 'Take it home and look at it for a week.',
              rule: 'Eat before you come',
              chair: 'The lamp',
            },
            designs: [
              drawing(pictures.inkFrog, 'Frog, climbing', '3 200', 3, 'A palm wide.'),
              drawing(
                pictures.inkMoth,
                'Moth with six eyes',
                '4 800',
                5,
                'Best on a shoulder blade.',
              ),
              drawing(pictures.inkDragonfly, 'Dragonfly', '3 600', 3, 'From above. Forearm.'),
              drawing(pictures.inkCricket, 'Cricket', '2 900', 2, 'Goes well round an ankle.'),
              drawing(pictures.inkSnail, 'Snail', '1 800', 1, 'The smallest I do.'),
              {
                ...drawing(pictures.inkWasp, 'Wasp', '3 600', 3, 'He’s afraid of them.'),
                who: 'Marek',
              },
            ],
          },
        },
      ],
    },
    {
      way: 'side',
      wide: 2,
      ground: { sort: 'plain', is: 'ink' },
      things: [
        { is: 'own/title', fill: { text: 'How it goes' }, look: { size: 'normal' } },
        {
          is: 'own/words',
          fill: {
            text: 'You tell me where, how big, and what it’s for. I send one drawing. If it isn’t right I send another, and if that isn’t right either, we have coffee.\n\nEat before you come. Bring somebody, or don’t. It takes as long as it takes, and you can say stop.\n\nNothing on hands or faces if it’s your first.',
          },
        },
      ],
    },
  ],
});
