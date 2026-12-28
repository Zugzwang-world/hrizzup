import { example, look } from '../make.ts';
import { pictures } from '../pictures.ts';

const drawing = (picture: { id: string }, says: string) => ({
  is: 'own/picture',
  fill: { picture: picture.id, says, alt: says },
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
      way: 'grid',
      wide: 3,
      title: 'Free to take. Each is drawn on one person, then it’s gone.',
      things: [
        drawing(pictures.inkFrog, 'Frog, climbing. A palm wide.'),
        drawing(pictures.inkMoth, 'Moth with six eyes. Shoulder blade.'),
        drawing(pictures.inkDragonfly, 'Dragonfly from above. Forearm.'),
        drawing(pictures.inkCricket, 'Cricket. Goes well round an ankle.'),
        drawing(pictures.inkSnail, 'Snail. The smallest I do.'),
        drawing(pictures.inkWasp, 'Wasp. Taken by Marek, who is afraid of them.'),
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
