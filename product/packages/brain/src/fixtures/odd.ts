import type { PageLike } from '../page.ts';
import { DAYS, LOOK, Maker } from '../panel/panel.ts';

/**
 * Invented pages for the moves that none of the panel's pages needs: with the panel's, they are enough
 * for every move in the book to be carried out at least once.
 */
function bar(): PageLike {
  const make = new Maker('bar', {
    kind: 'business',
    name: 'The Low Door',
    line: 'Open when the street is not',
    facts: {
      loves: ['cocktails'],
      hours: DAYS(
        null,
        null,
        ['20:00', '03:00'],
        ['20:00', '03:00'],
        ['20:00', '03:00'],
        ['20:00', '03:00'],
        ['20:00', '03:00'],
      ),
      links: ['a.example', 'x.substack.com', 'github.com/x', 'c.example'].map((to, i) => ({
        id: `k_bar0000${i}`,
        to: `https://${to}`,
        says: `Place ${i}`,
      })),
    },
  });
  const drinks = make.list(
    'Drinks',
    Array.from({ length: 26 }, (_, i): [string, object] => [`Number ${i + 1}`, { off: i === 3 }]),
  );
  make.band(
    {},
    ['own/title', { text: 'The Low Door' }, { look: { size: 'big' } }],
    ['own/picture', { picture: make.photo() }],
    ['own/words', { text: 'Mind your head.' }, { look: { as: 'hand' } }],
  );
  make.band({ way: 'list' }, ['own/list', drinks]);
  return make.page;
}

function shop(): PageLike {
  const make = new Maker('sho', { kind: 'business', name: 'Second Hand Lamps' });
  make.list('Lamps', ['Green', 'Brass', 'The ugly one']);
  make.band({}, ['own/title', { text: 'Second Hand Lamps' }]);
  make.band({}, ['own/words', { text: 'All of them work. Most of the time.' }]);
  return make.page;
}

function loud(): PageLike {
  const make = new Maker('lou', {
    kind: 'person',
    name: 'Pia',
    look: { ...LOOK, dials: { ...LOOK.dials, loud: 100 } },
    rooms: [
      { id: 'r_loud0001', word: 'one', name: 'One' },
      { id: 'r_loud0002', word: 'two', name: 'Two' },
    ],
    facts: { loves: ['music'], song: { link: 'https://example.com/a', title: 'A' } },
  });
  make.list('Mixtapes', ['For the ferry', 'For Tuesdays', 'For nobody']);
  make.band({}, ['own/title', { text: 'Pia' }], ['own/picture', { picture: make.photo() }]);
  for (let i = 0; i < 3; i += 1) make.band({}, ['own/picture', { picture: make.photo() }]);
  make.band({}, ['small/everything-on-offer', {}]);
  make.band({}, ['own/words', { text: 'Quietly, now, and only for you.' }]);
  make.band({}, ['own/player', { link: 'https://example.com/a', title: 'A', says: 'ours' }]);
  make.band({}, ['small/the-lift', {}]);
  for (let i = 0; i < 6; i += 1)
    make.band({}, ['own/link', { to: 'https://a.example', says: 'A' }]);
  return make.page;
}

function essay(): PageLike {
  const make = new Maker('ess', {
    kind: 'organisation',
    name: 'Society for Small Bridges',
    look: { ...LOOK, dials: { ...LOOK.dials, loud: 100 } },
  });
  const text = 'We count bridges. '.repeat(30);
  const walks = make.list('Walks', [
    ['The wet one', { when: '2026-11-01' }],
    ['The three by the mill', { when: '2027-02-01' }],
    ['Back by train', { when: '2027-03-01' }],
  ]);
  make.band({}, ['own/title', { text: 'Small Bridges' }]);
  make.band({}, ['small/everything-on-offer', {}]);
  make.band({}, ['own/words', { text }]);
  make.band({ way: 'list' }, ['own/list', walks]);
  make.band({}, ['small/everything-on-offer', {}]);
  make.band({}, ['small/everything-on-offer', {}]);
  return make.page;
}

function tailor(): PageLike {
  const make = new Maker('tai', {
    kind: 'business',
    name: 'Seam & Son',
    facts: { loves: ['sewing'], for: ['clothes'] },
    rooms: [
      { id: 'r_tail0001', word: 'coats', name: 'Coats' },
      { id: 'r_tail0002', word: 'repairs', name: 'Repairs' },
    ],
  });
  const coats = make.list('Coats that came back', ['The green one', 'The one with no lining']);
  make.band({}, ['own/title', { text: 'Seam & Son' }]);
  make.band({ way: 'list' }, ['own/list', coats]);
  return make.page;
}

export const ODD = { bar, shop, loud, essay, tailor } as const;
