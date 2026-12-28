import { type ElementRecord, type FileFacts, ownRecords, type Page } from '@hrizzup/page';
import { describe, expect, it } from 'vitest';
import {
  card,
  cardWays,
  EDGE,
  firstWords,
  flyer,
  flyerWays,
  hoursLines,
  matterOf,
  type Part,
  type Sheet,
  share,
  shorten,
} from './index.ts';

const LOOK: Page['look'] = {
  ground: { sort: 'plain' },
  colours: ['#f4efe3', '#ffffff', '#17283a', '#25607c', '#f3c017'],
  light: 'day',
  letters: { way: 'plain', set: 'plain' },
  hand: 'annie',
  text: 'grotesk',
  tie: 'bare',
  dials: { night: 0, messy: 0, loud: 50, worn: 0 },
};

/** The least a page can be: a name, and nothing else at all. */
const bare: Page = {
  v: 2,
  kind: 'person',
  name: 'Bo',
  line: '',
  facts: {},
  lists: [],
  look: LOOK,
  rooms: [],
  bands: [],
  things: [],
  open: true,
};

const photo = (id: string, wide = 2400, tall = 1600): FileFacts => ({
  id,
  sort: 'picture',
  wide,
  tall,
  bytes: 1,
  url: `/${id}`,
});
const files = Object.fromEntries(['f_1', 'f_2', 'f_3', 'f_4'].map((id) => [id, photo(id)]));

const thing = (id: string, is: string, fill: Page['things'][number]['fill']) => ({
  id,
  band: 'b_1',
  is,
  ver: 1,
  fill,
  look: {},
});
const full: Page = {
  ...bare,
  kind: 'business',
  name: 'The Bicycle Clinic',
  line: 'Bring it in limping, ride it home.',
  facts: {
    for: ['A puncture', 'A yearly check'],
    place: { words: 'Under the railway bridge\nGroningen' },
    mail: 'clinic@example.com',
  },
  lists: [
    {
      id: 'l_1',
      name: 'prices, look at them in March',
      items: [
        { id: 'i_1', name: 'Puncture', price: '€12' },
        { id: 'i_2', name: 'Brakes', price: '€18' },
        { id: 'i_3', name: 'A chain', price: '€32' },
        { id: 'i_4', name: 'Not any more', price: '€1', off: true },
      ],
    },
  ],
  bands: [
    { id: 'b_1', room: '', way: 'one' },
    { id: 'b_2', room: '', way: 'one', hidden: true },
  ],
  things: [
    thing('t_1', 'own/title', { text: { $from: 'name' } }),
    thing('t_2', 'own/words', { text: 'Leave yours before eight and it’s ready at five.' }),
    thing('t_3', 'own/list', {
      title: 'What it costs',
      items: { $from: 'lists/l_1', as: 'own' },
    }),
    ...Object.keys(files).map((id) => thing(`t_${id}`, 'own/picture', { picture: id })),
    { ...thing('t_9', 'own/words', { text: 'Nobody may read this.' }), band: 'b_2' },
  ],
};

const partsOf = (parts: readonly Part[]): Part[] =>
  parts.flatMap((part) => ('parts' in part ? [part, ...partsOf(part.parts)] : [part]));
const wordsOf = (sheet: Sheet) => JSON.stringify(sheet.parts);

describe('what a page has that is worth paper', () => {
  it('takes nothing that is hidden, switched off or gone', () => {
    const matter = matterOf(full, files);
    expect(JSON.stringify(matter)).not.toContain('Nobody may read this');
    expect(matter.tables[0]?.rows).toHaveLength(3);
    expect(matterOf(full, {}).shots).toEqual([]);
  });

  it('prints a list only where the page shows one, under the name it has there', () => {
    expect(matterOf(full, files).tables[0]?.name).toBe('What it costs');
    const things = full.things.filter(({ is }) => is !== 'own/list');
    expect(matterOf({ ...full, things }, files).tables).toEqual([]);
  });

  it('reads the list out of an element by its recipe, and nothing the element keeps to itself', () => {
    const record: ElementRecord = {
      ...ownRecords['own/list'],
      key: 'small/board',
      recipes: [
        { as: 'board', to: 'words/rows', takes: 'list', map: { what: 'name', at: 'when' } },
      ],
    };
    const shelf = { get: () => record };
    const rows: Record<string, string>[] = [
      { what: 'Open house', at: 'Friday', price: '€900' },
      { what: 'Dance', at: 'Saturday' },
    ];
    const board = { ...full, things: [thing('t_1', 'small/board', { words: { rows } })] };
    expect(matterOf(board, files, shelf).tables).toEqual([
      {
        name: '',
        rows: [
          { name: 'Open house', when: 'Friday' },
          { name: 'Dance', when: 'Saturday' },
        ],
      },
    ]);
    expect(matterOf(board, files).tables).toEqual([]);
  });

  it('reads a list that an element takes in two ways as it was poured', () => {
    const record: ElementRecord = {
      ...ownRecords['own/list'],
      key: 'small/week',
      recipes: [
        { as: 'hours', to: 'rows', takes: 'list', map: { label: 'name', time: 'when' } },
        { as: 'days', to: 'rows', takes: 'list', map: { label: 'name', day: 'when' } },
      ],
    };
    const rows: Record<string, string>[] = [
      { label: 'Bread', time: '08:00' },
      { label: 'Cake', day: 'Friday' },
    ];
    const week = { ...full, things: [thing('t_1', 'small/week', { rows })] };
    expect(matterOf(week, files, { get: () => record }).tables[0]?.rows).toEqual([
      { name: 'Bread', when: '08:00' },
      { name: 'Cake', when: 'Friday' },
    ]);
  });

  it('takes a list’s photographs only where the page draws them', () => {
    const items = [{ id: 'i_1', name: 'A chain', picture: 'f_1' }];
    const listed = (look: Page['things'][number]['look']) =>
      matterOf({ ...full, things: [{ ...thing('t_1', 'own/list', { items }), look }] }, files);
    expect(listed({ as: 'pictures' }).shots).toHaveLength(1);
    expect(listed({ as: 'lines' }).shots).toEqual([]);
    expect(listed({}).shots).toEqual([]);
  });

  it('cuts at a word what is longer than paper has room for', () => {
    expect(shorten('As it is.', 20)).toBe('As it is.');
    expect(shorten('One sentence. Another one that is longer.', 20)).toBe('One sentence.');
    expect(shorten('No end to this sentence in sight', 20)).toBe('No end to this…');
    expect(shorten('Small 3.50, large 4.50', 20)).toBe('Small 3.50, large…');
    expect(shorten('本を売る。猫がいる。毎日あける。', 10)).toBe('本を売る。猫がいる。');
    expect(shorten('8.30 pm, doors at 7.30 pm', 24)).toBe('8.30 pm, doors at 7.30…');
    expect(shorten('ร้านหนังสือเล็กๆริมคลองที่เปิดทุกวัน', 10)).toBe('ร้านหนังสื…');
    expect(shorten('A Konstantinopoulou-Papadopoulou', 12)).toBe('A Konstantin…');
  });

  it('prints a photograph only as large as it stays sharp', () => {
    const [shot] = matterOf(full, files).shots;
    expect(shot?.most).toBeCloseTo((2400 / 150) * 25.4);
    expect(matterOf(full, { f_1: photo('f_1', 320, 200) }).shots).toEqual([]);
  });

  it('writes the week on as few lines as it takes', () => {
    const day: [string, string][] = [['08:00', '18:00']];
    expect(hoursLines([day, day, day, [], day, day, []])).toEqual([
      'Mon to Wed, 08:00 to 18:00',
      'Fri and Sat, 08:00 to 18:00',
    ]);
    expect(hoursLines([day, day, day, day, day, day, day])).toEqual(['Every day, 08:00 to 18:00']);
  });

  it('quotes whole sentences only', () => {
    expect(firstWords('One. Two two. Three three three.', 14)).toBe('One. Two two.');
    expect(firstWords('First part.\n\nSecond part.', 200)).toBe('First part.');
    expect(firstWords('word '.repeat(200), 100)).toBe('');
  });
});

describe('the flyer', () => {
  it.each([
    ['a page with everything', full],
    ['a page with only a name', bare],
  ])('%s: five that differ, and never two on the same colour in a row', (_, page) => {
    const matter = matterOf(page, files);
    const five = [0, 1, 2, 3, 4].map((n) => flyer(matter, n));
    expect(new Set(five.map(({ way }) => way)).size).toBe(5);
    for (const [at, sheet] of five.entries()) {
      if (at > 0 && sheet.tone !== 'white') expect(sheet.tone).not.toBe(five[at - 1]?.tone);
    }
  });

  it('always says whose it is, and always carries the code', () => {
    for (const page of [full, bare]) {
      const matter = matterOf(page, files);
      for (let n = 0; n < 20; n += 1) {
        const sheet = flyer(matter, n);
        expect(wordsOf(sheet)).toContain(page.name);
        expect(partsOf(sheet.parts).some(({ is }) => is === 'code' || is === 'tabs')).toBe(true);
        expect(partsOf(sheet.parts).filter(({ is }) => is === 'made')).toHaveLength(1);
        expect(sheet.edge).toBeGreaterThanOrEqual(EDGE);
      }
    }
  });

  it('begins again in other colours', () => {
    const matter = matterOf(full, files);
    const many = flyerWays(matter).length;
    const again = Array.from({ length: many }, (_, n) => [
      flyer(matter, n),
      flyer(matter, n + many),
    ]);
    for (const [first, second] of again) expect(first?.way).toBe(second?.way);
    expect(again.some(([first, second]) => first?.tone !== second?.tone)).toBe(true);
  });

  it('spares the ink when asked', () => {
    const matter = matterOf(full, files);
    for (let n = 0; n < 16; n += 1) {
      const sheet = flyer(matter, n, { spare: true });
      expect(sheet.tone).toBe('white');
      expect(partsOf(sheet.parts).some((part) => 'tone' in part)).toBe(false);
    }
  });

  it('never puts black lines on a dark colour', () => {
    const drawn = { f_1: { ...photo('f_1'), sort: 'ink' as const } };
    const matter = matterOf(full, drawn);
    for (let n = 0; n < 24; n += 1) {
      const { way, tone } = flyer(matter, n);
      if (way === 'drawing' && tone !== 'white') expect(matter.dark[tone]).toBe(false);
    }
  });
});

describe('the business card', () => {
  it('has a front with the name and a back with the code', () => {
    for (const page of [full, bare]) {
      const matter = matterOf(page, files);
      for (let n = 0; n < cardWays(matter).length * 3; n += 1) {
        const { front, back } = card(matter, n);
        expect(wordsOf(front)).toContain(page.name);
        expect(partsOf(back.parts).some(({ is }) => is === 'code')).toBe(true);
      }
    }
  });

  it('can ask whoever scans it to leave a line', () => {
    const { back } = card(matterOf(full, files), 0, { meet: true });
    expect(wordsOf(back)).toContain('we’ve met');
    expect(partsOf(back.parts).some(({ is }) => is === 'address')).toBe(false);
  });
});

describe('the share picture', () => {
  it.each(['share', 'square'] as const)('%s: made from anything, down to a name alone', (what) => {
    for (const page of [full, bare]) {
      for (let n = 0; n < 9; n += 1) {
        expect(wordsOf(share(matterOf(page, files), what, n))).toContain(page.name);
      }
    }
  });
});
