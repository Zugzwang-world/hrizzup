import { example, items, look } from '../make.ts';
import { pictures } from '../pictures.ts';

const YELLOW = { sort: 'plain', is: 'second' } as const;

export const bicycleClinic = example('bicycle-clinic', 'Mends bicycles in Groningen', {
  kind: 'business',
  name: 'The Bicycle Clinic',
  line: 'Bring it in limping, ride it home.',
  look: look(['#f4efe3', '#ffffff', '#15283a', '#24607a', '#f1c011'], 'narrow'),
  facts: {
    for: ['A puncture', 'A yearly check', 'A bicycle that finds a new owner'],
    loves: ['bicycles', 'canals', 'radio plays'],
    hours: {
      zone: 'Europe/Amsterdam',
      week: [
        [['08:00', '18:00']],
        [['08:00', '18:00']],
        [['08:00', '18:00']],
        [['08:00', '20:00']],
        [['08:00', '18:00']],
        [['10:00', '14:00']],
        [],
      ],
      note: 'Somebody is usually there earlier. Knock.',
    },
    place: { words: 'Under the railway bridge\nGroningen', city: 'Groningen', country: 'NL' },
    mail: 'clinic@example.com',
  },
  lists: [
    {
      id: 'l_prices',
      name: 'What it costs',
      items: items([
        { name: 'Puncture, while you wait', price: '€12' },
        { name: 'Brakes that squeal', price: '€18' },
        { name: 'Gears that jump', price: '€25' },
        { name: 'A new chain, fitted', price: '€32' },
        { name: 'Everything, once a year', price: '€55' },
        { name: 'Found in a canal', price: 'We’ll talk' },
      ]),
    },
    {
      id: 'l_ward',
      name: 'In the ward today',
      items: items([
        { name: 'Blue, 1987, bent fork', note: 'Waits for a part from Leeds', when: 'Thursday' },
        { name: 'The postman’s, again', note: 'Flat battery, worn brakes', when: 'Tonight' },
        { name: 'Tandem with one good half', note: 'Both owners have been told', when: 'Friday' },
        { name: 'Child’s, red, outgrown', note: 'Looks for a new child', when: 'Free' },
      ]),
    },
  ],
  bands: [
    {
      way: 'one',
      air: 'close',
      ground: YELLOW,
      things: [
        {
          is: 'own/title',
          fill: { text: { $from: 'name' }, under: { $from: 'line' } },
          look: { size: 'huge' },
        },
      ],
    },
    {
      way: 'one',
      air: 'close',
      edge: 'window',
      ground: YELLOW,
      things: [
        {
          is: 'own/picture',
          fill: {
            picture: pictures.riders.id,
            alt: 'Six people cycling in a row, drawn in blue against a yellow evening',
          },
          span: 4,
        },
      ],
    },
    {
      way: 'one',
      things: [
        {
          is: 'own/list',
          fill: { title: 'What it costs', items: { $from: 'lists/l_prices', as: 'own' } },
          look: { as: 'columns' },
        },
      ],
    },
    {
      way: 'one',
      edge: 'window',
      air: 'close',
      things: [
        {
          is: 'small/visiting-hours',
          fill: {
            words: {
              title: 'Come and see them any time',
              under: 'Don’t mention rust',
              ward: 'In the ward today',
              quiet: 'No bells, please',
              offer: 'I have a part',
              home: 'Rode home',
            },
            projects: { $from: 'lists/l_ward', as: 'projects' },
          },
        },
      ],
    },
    {
      way: 'side',
      wide: 2,
      ground: { sort: 'plain', is: 'accent' },
      things: [
        {
          is: 'own/title',
          fill: { text: 'You ride the orange one home' },
          look: { size: 'big' },
        },
        {
          is: 'own/words',
          fill: {
            text: 'Leave yours before eight and it’s ready at five. Until then you ride the orange one. It has no gears, one bell too many, and people have asked to keep it.\n\nWe don’t sell new bicycles. If yours can’t be saved we say so, and take it apart for the others.',
          },
          look: { as: 'lead' },
        },
      ],
    },
    {
      way: 'one',
      things: [{ is: 'own/facts', fill: { title: 'Come by' }, look: { phone: false } }],
    },
  ],
});
