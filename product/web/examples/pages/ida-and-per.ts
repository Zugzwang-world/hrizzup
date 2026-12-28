import { heavyChair, thinChair } from '../drawings.ts';
import { example, items, look } from '../make.ts';

export const idaAndPer = example('ida-and-per', 'Two people, two chairs, one workshop', {
  kind: 'business',
  name: 'Ida and Per',
  line: 'We make two chairs. We don’t agree about chairs.',
  look: look(['#f4713f', '#ffe7d6', '#1c0d06', '#1c0d06', '#ffe7d6'], 'mono'),
  facts: {
    for: ['A chair', 'An argument about chairs'],
    loves: ['chairs', 'oak', 'joinery', 'lunch'],
    hours: {
      zone: 'Europe/Stockholm',
      week: [
        [['08:00', '16:00']],
        [['08:00', '16:00']],
        [['08:00', '16:00']],
        [['08:00', '16:00']],
        [['08:00', '12:00']],
        [],
        [],
      ],
      note: 'Knock hard. One of us is sawing.',
    },
    place: { words: 'Behind the old creamery\nNybro', city: 'Nybro', country: 'SE' },
    mail: 'chairs@example.com',
  },
  lists: [
    {
      id: 'l_agree',
      name: 'What we agree on',
      items: items([
        { name: 'Oak' },
        { name: 'No screws' },
        { name: 'Lunch at twelve' },
        { name: 'If it breaks, bring it back' },
      ]),
    },
    {
      id: 'l_not',
      name: 'What we don’t',
      items: items([
        { name: 'How many legs' },
        { name: 'Cushions' },
        { name: 'The radio' },
        { name: 'Whether that one is finished' },
      ]),
    },
  ],
  bands: [
    {
      way: 'one',
      things: [
        {
          is: 'own/title',
          fill: { text: 'Two chairs', under: { $from: 'line' } },
          look: { size: 'huge' },
        },
      ],
    },
    {
      way: 'side',
      wide: 2,
      air: 'close',
      things: [
        { is: 'own/ink', fill: thinChair },
        {
          is: 'own/title',
          fill: {
            text: 'Ida’s chair',
            under: '2.1 kilos. You can carry it on one finger. A chair should go where you go.',
          },
        },
      ],
    },
    {
      way: 'side',
      wide: 2,
      ground: { sort: 'plain', is: 'paper' },
      things: [
        {
          is: 'own/title',
          fill: {
            text: 'Per’s chair',
            under: '14 kilos. You can’t. A chair should be where you left it.',
          },
        },
        { is: 'own/ink', fill: heavyChair },
      ],
    },
    {
      way: 'side',
      wide: 2,
      ground: { sort: 'plain', is: 'ink' },
      things: [
        {
          is: 'own/list',
          fill: { title: 'What we agree on', items: { $from: 'lists/l_agree', as: 'own' } },
        },
        {
          is: 'own/list',
          fill: { title: 'What we don’t', items: { $from: 'lists/l_not', as: 'own' } },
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
            text: 'You tell us who is going to sit in it, and where. Ida draws. Per says no. Ida draws again. Eight weeks later there’s a chair.\n\nWe make one of each a month, so there’s a list. It’s on the door, in pencil.',
          },
        },
        { is: 'own/facts', fill: { title: 'Come and sit' } },
      ],
    },
  ],
});
