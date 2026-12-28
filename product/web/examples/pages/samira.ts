import { example, items, look } from '../make.ts';

export const samira = example('samira', 'Is looking for a kitchen to run', {
  kind: 'person',
  name: 'Samira',
  line: 'Head cook, looking for a kitchen in Leeds.',
  look: look(['#ffffff', '#eef2ff', '#101223', '#1f3dff', '#101223'], 'grotesk'),
  facts: {
    for: ['A cook who can start on Monday'],
    loves: ['cooking', 'rotas', 'markets', 'swimming before work'],
    place: { words: 'Leeds, or up to forty minutes from it', city: 'Leeds', country: 'GB' },
    phone: '+44 113 496 0000',
    mail: 'samira@example.com',
  },
  lists: [
    {
      id: 'l_can',
      name: 'What I do',
      items: items([
        { name: 'Lunch for 240 by a quarter past twelve' },
        { name: 'Order, count, and throw away very little' },
        { name: 'Teach people who have never held a knife' },
        { name: 'Write rotas nobody argues with' },
        { name: 'Say no to a supplier, nicely, on the phone' },
      ]),
    },
    {
      id: 'l_not',
      name: 'What I don’t',
      items: items([{ name: 'Nights' }, { name: 'Shouting' }, { name: 'Foam' }]),
    },
    {
      id: 'l_was',
      name: 'Where I’ve been',
      items: items([
        {
          name: 'Head cook, a primary school',
          note: '240 lunches a day. 41 allergies, all on one wall, none of them ever a surprise.',
          when: '2019 to now',
        },
        {
          name: 'Second cook, a hospital',
          note: 'Where I learned to make things taste of something without salt.',
          when: '2014 to 2019',
        },
        {
          name: 'Everything, my uncle’s café',
          note: 'Where I learned to cook. Also to unblock a sink.',
          when: '2009 to 2014',
        },
      ]),
    },
  ],
  bands: [
    {
      way: 'one',
      air: 'far',
      things: [
        {
          is: 'own/title',
          fill: {
            text: 'I can start on Monday.',
            under:
              'Samira, head cook. I run a school kitchen that closes at Christmas, and I’m looking for the next one.',
          },
          look: { size: 'huge' },
        },
      ],
    },
    {
      way: 'side',
      wide: 3,
      things: [
        {
          is: 'own/list',
          span: 2,
          fill: { title: 'What I do', items: { $from: 'lists/l_can', as: 'own' } },
        },
        {
          is: 'own/list',
          fill: { title: 'What I don’t', items: { $from: 'lists/l_not', as: 'own' } },
        },
      ],
    },
    {
      way: 'side',
      wide: 2,
      ground: { sort: 'plain', is: 'paper' },
      things: [
        {
          is: 'own/list',
          fill: { title: 'Where I’ve been', items: { $from: 'lists/l_was', as: 'own' } },
          look: { as: 'days' },
        },
        {
          is: 'small/the-sampler',
          fill: {
            words: {
              name: 'Samira',
              alphabet: 'Nobody leaves hungry',
              needle: 'Bread',
              far: 'It rises. It doesn’t always stay up.',
              unpaid: 'Unblocking a sink',
              there: 'What do you do with yesterday’s rice?',
            },
            lines: [
              {
                id: 'n_1',
                what: 'Head cook, a primary school',
                years: '2019 to now',
                back: 'The first week I cried in the cold room. Nobody knows, except you.',
                where: '240 lunches a day',
                note: 'Ask me about the wall with 41 allergies.',
                motif: 'apple',
              },
              {
                id: 'n_2',
                what: 'Second cook, a hospital',
                years: '2014 to 2019',
                back: 'Nobody is pleased to be there. You can still make the soup good.',
                where: 'Without salt',
                note: 'Ask me what to do instead of salt.',
                motif: 'heart',
              },
              {
                id: 'n_3',
                what: 'Everything, my uncle’s café',
                years: '2009 to 2014',
                back: 'He paid me in lunch for the first year.',
                where: 'Where I learned to cook',
                note: 'Ask me about the sink.',
                motif: 'cup',
              },
            ],
          },
        },
      ],
    },
    {
      way: 'side',
      wide: 2,
      things: [
        {
          is: 'own/title',
          fill: { text: 'What a day looks like' },
          look: { size: 'normal' },
        },
        {
          is: 'own/words',
          fill: {
            text: 'I’m in at half past six, because the bread is. By eight everybody knows what they’re doing and why. At eleven it’s loud. At a quarter past twelve it’s quiet, because they’re eating.\n\nThen we sit down and eat the same thing. If we don’t want to, it goes off the menu.',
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
          fill: {
            text: 'Mornings, weekdays, a proper oven.',
            under: 'That’s all I’m asking for. Come and try my soup before you decide.',
          },
          look: { size: 'normal' },
        },
        { is: 'own/facts', fill: {}, look: { hours: false } },
      ],
    },
  ],
});
