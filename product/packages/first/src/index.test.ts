import type { Answers, FileFacts, Files, Page, Thing } from '@hrizzup/page';
import { fit, withoutEmpty } from '@hrizzup/page';
import { shelf } from '@hrizzup/shelf/all';
import { describe, expect, it } from 'vitest';
import { firstPages, type Made, makeFirst, whyOf } from './index.ts';
import { LOOKS } from './looks.ts';
import { pagesFor, type Shelf } from './make.ts';
import { SHAPES } from './shapes.ts';
import { together } from './stuff.ts';
import { NEVER, SUITS } from './suits.ts';

const picture = (id: string, wide: number, tall: number): FileFacts => ({
  id: `f_${id.padEnd(16, '0')}`,
  sort: 'picture',
  bytes: 90_000,
  url: `/files/${id}`,
  wide,
  tall,
  colours: ['#20303c', '#d9cdb8', '#b04a2c', '#7c8f6a', '#f3ede1'],
});
const shown = [
  picture('sea', 2400, 1600),
  picture('stairs', 1600, 2400),
  picture('boat', 2000, 1500),
  picture('door', 1500, 1500),
  picture('cup', 1800, 1200),
  picture('rope', 1400, 2000),
];
const small = picture('dog', 520, 390);
const FILES: Files = Object.fromEntries([...shown, small].map((one) => [one.id, one]));

const who = (more: Partial<Answers>): Answers => ({
  kind: 'person',
  name: 'Mira Osei',
  for: [],
  loves: [],
  told: {},
  files: [],
  ...more,
});

/** Invented people, from somebody who gave everything to somebody who gave a name. */
const PEOPLE: { [id: string]: Answers } = {
  much: who({
    loves: ['Boats', 'The sea', 'Old maps', 'Bread'],
    words: 'I mend small boats. Bring yours before the winter, and we will look at it together.',
    files: shown.map((one) => one.id),
    link: 'https://example.com/mira',
    city: 'Accra',
  }),
  pictures: who({ files: shown.map((one) => one.id) }),
  onePicture: who({ files: [small.id] }),
  loves: who({ for: ['Just be fun', 'Tell my story'], loves: ['Chess', 'Moss', 'Trains'] }),
  name: who({}),
  wishes: who({ for: ['Show what I make', 'Get messages', 'Help me meet people'] }),
  firm: who({ kind: 'business', name: 'Osei & Bell', words: 'Wills, houses and quarrels.' }),
  club: who({
    kind: 'organisation',
    name: 'The Thursday Choir',
    for: ['Find new members', 'Say what’s on'],
    loves: ['Singing', 'Tea'],
  }),
  loss: who({
    loves: ['Old radios', 'Tea'],
    words: 'Since Grace died I repair radios. People bring them, and they stay for tea.',
  }),
  gift: who({
    name: 'Tom',
    loves: ['Cooking', 'Bad jokes', 'Cycling'],
    words: 'You said no presents. This is not a present, it is a website.',
    files: [shown[0]?.id as string],
    gift: { to: 'Tom', from: 'Ida' },
  }),
};
const everybody = Object.entries(PEOPLE);

async function made(answers: Answers, round = 0): Promise<Made[]> {
  const all: Made[] = [];
  for await (const one of makeFirst(answers, FILES, round)) all.push(one);
  return all;
}
const elements = (page: Page) => page.things.filter((one) => !one.is.startsWith('own/'));
const isOpen = (fill: unknown) => !/l_loves|"i_/.test(JSON.stringify(fill));

describe.each(everybody)('three first pages for somebody who gave: %s', (_id, answers) => {
  it('are pages the builder takes, in every round', async () => {
    for (const round of [0, 1, 2, 3]) {
      for (const page of await firstPages(answers, FILES, round)) {
        expect(fit(page, shelf).filter((one) => one.stop)).toEqual([]);
      }
    }
  });

  it('look the same to a visitor: nothing on them waits for its owner to write in it', async () => {
    for (const round of [0, 1, 2, 3]) {
      for (const page of await firstPages(answers, FILES, round)) {
        expect(withoutEmpty(page, shelf)).toEqual(page);
      }
    }
  });

  it('differ in shape, in colour and in typeface, and come again for the same answers', async () => {
    const three = await made(answers);
    const of = (say: (one: Made) => string) => new Set(three.map(say)).size;
    expect(three).toHaveLength(3);
    expect(of(({ shape }) => shape)).toBe(3);
    expect(of(({ page }) => page.look.colours.join())).toBe(3);
    expect(of(({ page }) => page.look.text)).toBe(3);
    expect(await made(answers)).toEqual(three);
    const others = await made(answers, 1);
    expect(others.map(({ look }) => look)).not.toEqual(three.map(({ look }) => look));
  });

  it('keep the rules a judge’s faults became', async () => {
    for (const round of [0, 1]) {
      for (const { faults, shape } of await made(answers, round)) {
        expect(faults, `${shape}, round ${round}`).toEqual([]);
      }
    }
  });

  it('invent nothing: every word on them is theirs, or the plain name of a list', async () => {
    const theirs = JSON.stringify(answers);
    for (const page of await firstPages(answers, FILES)) {
      for (const { is, fill } of page.things) {
        const text =
          is === 'own/title' || is === 'own/words' ? (fill as { text: unknown }).text : 0;
        if (typeof text !== 'string') continue;
        const ours = /^What (I love|we’re about|.+ loves)$/.test(text);
        const line = text === together(answers.loves) || text === answers.gift?.from;
        expect(ours || line || theirs.includes(text), text).toBe(true);
      }
    }
  });

  it('hold only elements that belong to such an owner, and hardly any that wait', async () => {
    for (const round of [0, 1, 2]) {
      for (const page of await firstPages(answers, FILES, round)) {
        const all = elements(page);
        for (const { is, fill } of all) {
          expect(SUITS[is]?.of).toContain(answers.kind);
          if (isOpen(fill)) expect(SUITS[is]?.open?.of, is).toContain(answers.kind);
        }
        const much = answers.loves.length > 0 || answers.words || answers.files.length > 2;
        expect(all.filter(({ fill }) => isOpen(fill)).length).toBeLessThanOrEqual(
          much || answers.kind !== 'person' ? 1 : 2,
        );
        const asking = all.filter(({ is }) => SUITS[is]?.like === 'asks');
        expect(asking.length).toBeLessThanOrEqual(1);
        expect(new Set(all.map(({ is }) => is)).size).toBe(all.length);
      }
    }
  });
});

describe('what stands on a first page', () => {
  const somebody = (more: Partial<Answers>): Answers => ({
    kind: 'person',
    name: 'Ida Lund',
    for: [],
    loves: [],
    told: {},
    files: [],
    ...more,
  });
  it('never comes twice on the three pages', async () => {
    for (const answers of Object.values(PEOPLE)) {
      const all = (await firstPages(answers, FILES)).flatMap((page) => elements(page));
      expect(new Set(all.map(({ is }) => is)).size).toBe(all.length);
    }
  });
  it('says where they are, once', async () => {
    const answers = somebody({ city: 'Leeds', loves: ['Baking', 'Football', 'Mornings'] });
    for (const round of [0, 1, 2]) {
      for (const page of await firstPages(answers, FILES, round)) {
        const places = page.things.filter(({ fill }) =>
          JSON.stringify(fill).includes('facts/place/words'),
        );
        expect(places.length).toBeGreaterThan(0);
      }
    }
  });
  it('puts no single word under the name of a club or a firm', async () => {
    const answers = somebody({ kind: 'organisation', name: 'Second Home', loves: ['Animals'] });
    for (const round of [0, 1, 2]) {
      for (const page of await firstPages(answers, FILES, round)) {
        expect(page.line).toBe('');
        expect(JSON.stringify(page.things)).not.toContain('Animals');
      }
    }
  });
  it('takes a whole sentence somebody loves as their words, never as a name in a list', async () => {
    const long = 'Seventy-one years of the same mountain, from both sides';
    const short = ['Walking', 'Bread', 'Snow'];
    for (const loves of [[...short, long], [long]]) {
      for (const page of await firstPages(somebody({ loves }), FILES)) {
        expect(page.lists.flatMap(({ items }) => items.map(({ name }) => name))).not.toContain(
          long,
        );
        expect(page.line).not.toContain(long);
        expect(JSON.stringify(page.things)).toContain(long);
      }
    }
  });
  it('writes a name on an element only when its typeface has the letters', async () => {
    const answers = somebody({ name: 'Zoë Ångström-Nguyễn' });
    for (const round of [0, 1, 2]) {
      for (const page of await firstPages(answers, FILES, round)) {
        for (const { fill } of elements(page)) expect(JSON.stringify(fill)).not.toContain('"name"');
        expect(JSON.stringify(page.things)).toContain('"name"');
      }
    }
  });
  it('shows a photograph early and by itself or in what opens the page, however small it is', async () => {
    const large = Object.keys(SUITS).filter((key) => SUITS[key]?.opens);
    for (const answers of [PEOPLE.much, PEOPLE.pictures, PEOPLE.onePicture] as Answers[]) {
      for (const page of await firstPages(answers, FILES)) {
        const top = page.bands.slice(0, 3).map(({ id }) => id);
        const shows = ({ is, band }: Thing) =>
          is === 'own/picture' ? top.includes(band) : large.includes(is) && top[0] === band;
        expect(page.things.some(shows)).toBe(true);
      }
    }
  });

  it('opens some pages with a big piece: their name in it, their photographs, and no title that says the name again', async () => {
    const large = Object.keys(SUITS).filter((key) => SUITS[key]?.opens);
    let seen = 0;
    for (let round = 0; round < 12; round++) {
      for (const page of await firstPages(PEOPLE.much as Answers, FILES, round)) {
        const big = page.things.filter(({ is }) => large.includes(is));
        if (big.length === 0) continue;
        seen++;
        expect(big).toHaveLength(1);
        const [one] = big as [Thing];
        expect(one.band).toBe(page.bands[0]?.id);
        expect(one.fill).toMatchObject({ name: { $from: 'name' } });
        expect(Object.keys(one.look as object)).toContain('letters');
        const last = page.bands.at(-1)?.id;
        const titles = page.things.filter(({ is, band }) => is === 'own/title' && band !== last);
        expect(JSON.stringify(titles)).not.toContain('"$from":"name"');
        // no photograph stands on a page twice
        const files = JSON.stringify(page.things).match(/f_[a-z0-9]{16}/g) ?? [];
        expect(new Set(files).size).toBe(files.length);
      }
    }
    expect(seen).toBeGreaterThan(3);
  });

  it('is the same page whichever of its elements arrives first', async () => {
    const pages = async (wait: (key: string) => number) => {
      const slow: Shelf = {
        cards: shelf.cards,
        load: async (key, version) => {
          await new Promise((done) => setTimeout(done, wait(key)));
          return shelf.get(key, version) ?? null;
        },
      };
      const out: Page[] = [];
      for (const answers of [PEOPLE.much, PEOPLE.loves, PEOPLE.pictures] as Answers[])
        for (const round of [0, 1, 2])
          for await (const { page } of pagesFor(answers, FILES, round, slow)) out.push(page);
      return JSON.stringify(out);
    };
    const [first, last] = await Promise.all([
      pages((key) => key.charCodeAt(6) % 7),
      pages((key) => 7 - (key.charCodeAt(6) % 7)),
    ]);
    expect(first).toBe(last);
  });

  it('never runs out of looks, however often somebody asks for three others', async () => {
    for (const answers of [PEOPLE.much, PEOPLE.club] as Answers[])
      for (const round of [7, 14, 25])
        expect(await firstPages(answers, FILES, round)).toHaveLength(3);
  });

  it('begins a gift with whoever gives it: their words and their name', async () => {
    for (const page of await firstPages(PEOPLE.gift as Answers, FILES)) {
      const top = page.things.filter(({ band }) =>
        page.bands.slice(0, 2).some((b) => b.id === band),
      );
      const said = JSON.stringify(top.map(({ fill }) => fill));
      expect(said).toContain('no presents');
      expect(said).toContain('Ida');
      expect(page.gift).toEqual({ to: 'Tom', from: 'Ida' });
    }
  });

  it('is quiet beside a loss, and where people come with a worry', async () => {
    for (const round of [0, 1, 2]) {
      for (const page of await firstPages(PEOPLE.loss as Answers, FILES, round))
        for (const { is } of elements(page)) expect(SUITS[is]?.still, is).toBe(true);
      for (const page of await firstPages(PEOPLE.firm as Answers, FILES, round))
        for (const { is } of elements(page)) expect(SUITS[is]?.sober, is).toBe(true);
    }
  });

  it('says what they love once: as words, or in an element', async () => {
    for (const round of [0, 1, 2]) {
      for (const page of await firstPages(PEOPLE.loves as Answers, FILES, round)) {
        const said = page.things.filter(({ fill }) => {
          const all = JSON.stringify(fill);
          return /l_loves|"\$from":"line"|Moss/.test(all);
        });
        expect(said).toHaveLength(1);
      }
    }
  });

  it('comes with a line that says why', async () => {
    const [page] = await firstPages(PEOPLE.much as Answers, FILES);
    expect(whyOf(page as Page)).toMatch(/^.+\. .+\.$/);
  });
});

describe('the written lists', () => {
  it('names every element of the shelf: with whom it belongs to, or why it is never put there unasked', () => {
    const all = shelf.cards.map(({ key }) => key).filter((key) => !key.startsWith('own/'));
    expect([...Object.keys(SUITS), ...Object.keys(NEVER)].sort()).toEqual([...new Set(all)].sort());
  });
  it('has shapes and looks under names of their own', () => {
    expect(new Set(SHAPES.map(({ id }) => id)).size).toBe(SHAPES.length);
    expect(new Set(LOOKS.map(({ id }) => id)).size).toBe(LOOKS.length);
  });
});

describe('several things in one line', () => {
  it.each([
    [['Cooking', 'Cycling', 'The sea'], 'Cooking, cycling and the sea'],
    // one that may be a name keeps its capital, so each stands by itself
    [['Chess', 'Moss', 'Trains'], 'Chess. Moss. Trains.'],
    [['Making things', 'Trams', 'Lisbon'], 'Making things. Trams. Lisbon.'],
    [['Chess'], 'Chess'],
    [[], ''],
  ])('%j', (words, says) => expect(together(words)).toBe(says));
});
