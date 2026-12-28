import type { FileFacts, Json } from '@hrizzup/page';
import { example, look } from '../make.ts';
import { pictures } from '../pictures.ts';

const day = (
  date: string,
  title: string,
  place: string,
  people: string,
  text: string,
  picture: FileFacts,
  says: string,
): { is: string; fill: { [key: string]: Json } } => ({
  is: 'own/day',
  fill: {
    day: date,
    title,
    place,
    people,
    text,
    pictures: [{ id: 'p_1', picture: picture.id, says }],
  },
});

export const tomasz = example(
  'tomasz',
  'Crosses America with a chessboard',
  {
    kind: 'person',
    name: 'Tomasz plays anyone',
    line: 'West to east by bus, one game a day with whoever sits down.',
    look: look(['#e9e4d8', '#ffffff', '#1c2321', '#b2402a', '#2f5d50'], 'typewriter'),
    facts: {
      for: ['A game'],
      loves: ['chess', 'buses', 'diners', 'maps'],
      place: { words: 'Between two bus stations', country: 'US' },
      mail: 'tomasz@example.com',
    },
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
        way: 'one',
        air: 'far',
        things: [
          day(
            '2026-10-02',
            'The end of the road is a motel',
            'Wildwood, New Jersey',
            'the night porter',
            'Reached the sea at eleven at night. The porter had never played. By two he had beaten me with my own opening.',
            pictures.tripSeaShell,
            'The last sign before the water',
          ),
          day(
            '2026-09-24',
            'Pieces up to my knee',
            'Crystal City, Virginia',
            'Ruth, on her lunch break',
            'You need two people to castle. Ruth ran the kingside, I ran out of time.',
            pictures.tripGiantChess,
            'Nobody had moved the white queen since spring',
          ),
          day(
            '2026-09-15',
            'Eggs, and a draw',
            'Auburn, New York',
            'everyone at the counter',
            'Six of them against me, one move each. They argued so long that my eggs went cold, and a draw was offered out of pity.',
            pictures.tripAuburnDiner,
            'Before the breakfast crowd',
          ),
          day(
            '2026-09-03',
            'Four hours to the next bus',
            'St. Paul, Minnesota',
            'a piano tuner called Lee',
            'The biggest waiting room I’ve ever had to myself. Lee sat down across from me, took both my rooks, and went to tune something.',
            pictures.tripUnionDepot,
            'Good light for a long game',
          ),
          day(
            '2026-08-21',
            'Lost a game, got a haircut',
            'Springfield, Missouri',
            'the barber, who won',
            'We played for the haircut. I’d have needed one anyway.',
            pictures.tripBarbers,
            'The board lay on the third chair',
          ),
          day(
            '2026-08-02',
            'A table that already had a board on it',
            'Denver, Colorado',
            'two students',
            'Three games before noon. They wrote the moves on a pizza box, and I still have the lid.',
            pictures.tripChessTable,
            'Sixteenth Street',
          ),
          day(
            '2026-07-19',
            'Day one: clean socks',
            'Dubois, Wyoming',
            'nobody yet',
            'One bag, one board, thirty-two pieces. Counted them twice while the machine ran.',
            pictures.tripLaundromat,
            'They write it as two words here',
          ),
        ],
      },
      { way: 'one', things: [{ is: 'own/met', fill: { title: 'Who I played' } }] },
    ],
  },
  [
    {
      who: 'noor',
      line: 'Took a picture of the board and lost the game. The picture was worth it.',
      day: '2026-08-27',
      place: 'Rapid City, South Dakota',
    },
  ],
);
