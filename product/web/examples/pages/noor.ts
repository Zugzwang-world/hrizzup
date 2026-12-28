import type { FileFacts } from '@hrizzup/page';
import { lent } from '../lent.ts';
import { example, look } from '../make.ts';
import { pictures } from '../pictures.ts';

const wide = (file: string, says: string, span?: 2) => ({
  is: 'own/picture',
  ...(span ? { span } : {}),
  fill: { picture: file, says, alt: says },
});

const frame = (picture: FileFacts, title: string, place: string) => ({
  id: `p_${picture.id.slice(6, 12)}`,
  pic: lent(picture).id,
  title,
  ...(place ? { place } : {}),
});

export const noor = example(
  'noor',
  'Photographs what stands by the road',
  {
    kind: 'person',
    name: 'Noor',
    line: 'Eleven dinosaurs, 4,000 miles, one flat tyre.',
    look: look(['#0d0d0f', '#1b1b1f', '#f4f1ea', '#ffb84d', '#6fb7ff'], 'grotesk', {
      light: 'night',
    }),
    facts: {
      for: ['A print', 'A job with a long drive in it'],
      loves: ['photography', 'road trips', 'dinosaurs', 'petrol station coffee'],
      place: { words: 'Usually on the way somewhere', country: 'US' },
      mail: 'noor@example.com',
    },
    bands: [
      {
        way: 'full',
        things: [
          {
            is: 'own/picture',
            fill: {
              picture: 'f_roaddesert000000',
              alt: 'A dinosaur made of black wire on white hills in Texas',
            },
            look: { x: 70, y: 60 },
          },
          {
            is: 'own/title',
            fill: {
              text: 'Eleven dinosaurs',
              under: '4,000 miles, one flat tyre. Photographs by Noor.',
            },
            look: { size: 'big' },
          },
        ],
      },
      {
        way: 'side',
        wide: 3,
        things: [
          wide(
            'f_roadsmile0000000',
            'Rapid City, South Dakota. He is pleased to see everybody.',
            2,
          ),
          {
            is: 'own/words',
            fill: {
              text: 'I drove from Texas to Washington to photograph bridges.\n\nThe bridges were fine.',
            },
            look: { as: 'lead' },
          },
        ],
      },
      {
        way: 'one',
        edge: 'window',
        air: 'close',
        things: [
          {
            is: 'own/picture',
            fill: {
              picture: 'f_roadtwo000000000',
              alt: 'Two rust-red dinosaurs facing each other on sand in Gila Bend, Arizona',
            },
            look: { shape: 'wide', y: 45 },
          },
        ],
      },
      {
        way: 'one',
        air: 'close',
        things: [
          {
            is: 'own/title',
            fill: {
              text: 'I waited an hour for one of them to move.',
              under: 'Gila Bend, Arizona',
            },
            look: { size: 'small' },
          },
        ],
      },
      {
        way: 'side',
        wide: 2,
        things: [
          wide('f_roadwings0000000', 'Vantage, Washington. It would leave if it could.'),
          wide(
            'f_roaddusk00000000',
            'Cabazon, California. Ten minutes before the car park lights.',
          ),
        ],
      },
      {
        way: 'one',
        things: [wide('f_roadasleep000000', 'Rapid City again. She has lost something.')],
      },
      {
        way: 'side',
        wide: 3,
        things: [
          wide('f_roadtree00000000', 'Gila Bend. Eating the only tree.'),
          wide('f_roadbones0000000', 'Arizona. Somebody stopped halfway, and was right to.', 2),
        ],
      },
      {
        way: 'side',
        wide: 2,
        things: [
          wide('f_roadhead00000000', 'Ruidoso, New Mexico. The rest of him was never built.'),
          wide('f_roadsilver000000', 'Near Velarde, New Mexico. Singing, I think.'),
        ],
      },
      {
        way: 'side',
        wide: 2,
        air: 'far',
        things: [
          {
            is: 'own/title',
            fill: {
              text: 'He has seen something.',
              under: 'I looked too. There was nothing there. I went home after this one.',
            },
            look: { size: 'normal' },
          },
          wide('f_roadaway00000000', 'The eleventh.'),
        ],
      },
      {
        way: 'one',
        edge: 'window',
        air: 'close',
        things: [
          {
            is: 'small/contact-sheet',
            fill: {
              words: {
                margin: 'Eleven dinosaurs, one roll.',
                pencil: 'Ring the one you’d hang. I won’t laugh.',
                thanks: 'Good eye. I’ll write to you.',
                missed: 'The twelfth. It was behind a car wash.',
                offer: 'A print',
              },
              frames: [
                frame(pictures.roadDesert, 'Black wire, white hills', 'Texas'),
                frame(pictures.roadSmile, 'Pleased to see everybody', 'Rapid City'),
                frame(pictures.roadTwo, 'Neither of them moved', 'Gila Bend'),
                frame(pictures.roadWings, 'It would leave if it could', 'Vantage'),
                frame(pictures.roadDusk, 'Before the car park lights', 'Cabazon'),
                frame(pictures.roadAsleep, 'She has lost something', 'Rapid City'),
                frame(pictures.roadTree, 'Eating the only tree', 'Gila Bend'),
                frame(pictures.roadBones, 'Somebody stopped halfway', 'Arizona'),
                frame(pictures.roadHead, 'The rest was never built', 'Ruidoso'),
                frame(pictures.roadSilver, 'Singing, I think', 'Near Velarde'),
                frame(pictures.roadAway, 'The eleventh', ''),
              ],
            },
          },
        ],
      },
      { way: 'one', things: [{ is: 'own/met', fill: { title: 'Who I met on the way' } }] },
      {
        way: 'side',
        wide: 2,
        ground: { sort: 'plain', is: 'accent' },
        things: [
          {
            is: 'own/title',
            fill: {
              text: 'Any of them, on paper, by post.',
              under: 'As big as you have a wall for.',
            },
            look: { size: 'normal' },
          },
          {
            is: 'own/link',
            fill: { to: 'mailto:noor@example.com', says: 'Ask for a print' },
            look: { as: 'button' },
          },
        ],
      },
      {
        way: 'one',
        air: 'close',
        things: [
          {
            is: 'own/words',
            fill: {
              text: 'The photographs are really by Carol M. Highsmith, who gave them to everybody through the Library of Congress. Noor is made up.',
            },
            look: { size: 'small' },
          },
        ],
      },
    ],
  },
  [
    {
      who: 'tomasz',
      line: 'Played Noor on a bench under the green one. It kept looking at my queen.',
      day: '2026-08-27',
      place: 'Rapid City, South Dakota',
    },
  ],
);
