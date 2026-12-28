import { lent } from '../lent.ts';
import { example, items, type Lines, look } from '../make.ts';
import { sounds } from '../sounds.ts';

const verse = (first: string, rest: string): Lines => ({
  way: 'one',
  things: [
    { is: 'own/title', fill: { text: first }, look: { size: 'big' } },
    { is: 'own/words', fill: { text: rest }, look: { as: 'lead' } },
  ],
});

export const lou = example('lou', 'Has one song', {
  kind: 'person',
  name: 'Lou',
  line: 'I have one song. This is it.',
  look: look(['#ffd84a', '#fff6d6', '#2b1a00', '#b3261e', '#2b1a00'], 'serif', { light: 'dusk' }),
  facts: {
    for: ['The song', 'The song, at a wedding'],
    loves: ['one song', 'kitchens', 'night trains', 'plain words'],
    place: {
      words: 'Second Friday of the month, in the back room, before the quiz',
      city: 'Hull',
      country: 'GB',
    },
    mail: 'lou@example.com',
  },
  lists: [
    {
      id: 'l_years',
      name: 'Nine years of it',
      items: items([
        { name: 'First line, on the back of a parking ticket', when: '2017' },
        { name: 'A bridge', note: 'With a key change. I was young.', when: '2018' },
        { name: 'No bridge', when: '2019' },
        { name: 'Played it at a wedding', note: 'Too slow. They danced anyway.', when: '2022' },
        { name: 'Took out the word “forever”', when: '2024' },
        { name: 'Put in the stairs', note: 'That was it, that was the song.', when: '2026' },
      ]),
    },
  ],
  bands: [
    {
      way: 'one',
      air: 'close',
      things: [
        {
          is: 'own/title',
          fill: { text: 'One song', under: { $from: 'line' } },
          look: { size: 'huge' },
        },
        {
          is: 'small/phone-in-a-glass',
          fill: {
            words: {
              boot: 'My good boots',
              box: 'Not a loudspeaker',
              under: 'A guitar pick. Mine.',
            },
            songs: [
              {
                id: 's_1',
                title: 'One song',
                who: 'Lou',
                sound: lent(sounds.oneSong).id,
                say: 'Without the words. Those are yours to sing.',
                when: 'Since 2017',
                place: 'glass',
              },
            ],
          },
        },
      ],
    },
    verse(
      'Leave the light on in the kitchen.',
      'I’ll be late, I’ll be slow.\nThere’s a train that stops for nothing\nand a field full of snow.',
    ),
    {
      ...verse(
        'I have only got the one song.',
        'I’ve been at it for years.\nI took out all the big words\nand left in the stairs.',
      ),
      ground: { sort: 'plain', is: 'ink' },
    },
    verse(
      'Leave the light on in the kitchen.',
      'Go to bed, don’t stay awake.\nI’ll come in with my shoes off.\nI know the sound the stairs make.',
    ),
    {
      way: 'side',
      wide: 2,
      ground: { sort: 'plain', is: 'paper' },
      things: [
        {
          is: 'own/title',
          fill: {
            text: 'It took nine years.',
            under: 'It is three minutes long, so that is a second every eighteen days.',
          },
          look: { size: 'normal' },
        },
        {
          is: 'own/list',
          fill: { items: { $from: 'lists/l_years', as: 'own' } },
          look: { as: 'days' },
        },
      ],
    },
    {
      way: 'one',
      things: [
        {
          is: 'own/title',
          fill: {
            text: 'Second Friday of the month, in the back room, before the quiz.',
            under: 'I play it twice if somebody asks. Somebody always asks. It’s my sister.',
          },
          look: { size: 'normal' },
        },
      ],
    },
  ],
});
