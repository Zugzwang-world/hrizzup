import { firstPages as makePages } from '@hrizzup/first';
import { answersSchema, fit as check, type Files } from '@hrizzup/page';
import { shelf } from '@hrizzup/shelf/all';
import { describe, expect, it } from 'vitest';
import { allWays } from './all.ts';
import { type Answers, address, crossOut, run } from './answers.ts';
import { setAside } from './begin.ts';
import {
  type Ask,
  after,
  type Given,
  type Givens,
  isAnswered,
  route,
  settle,
  type Way,
} from './way.ts';

const firstPages = (answers: Answers, files: Files, round: number) =>
  makePages({ told: {}, ...answers }, files, round);

const [plain, gift, kinds] = allWays as [Way, Way, Way];

const given = (ask: Ask) =>
  ask.as === 'type'
    ? { typed: ask.typed === 'link' ? 'example.com' : 'Mira' }
    : ask.as === 'photo'
      ? { photo: { url: 'data:image/webp;base64,', wide: 4, tall: 3, bytes: 1 } }
      : { picked: [ask.choices?.[0]?.id ?? ''] };

describe.each(allWays)('the way $id', (way) => {
  it('leads nowhere that isn’t there, and names every question once', () => {
    const ids = way.asks.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const ask of way.asks) {
      for (const goto of [ask.goto, ...(ask.choices ?? []).map((choice) => choice.goto)]) {
        if (goto) expect([...ids, 'end']).toContain(goto);
      }
      const choices = (ask.choices ?? []).map(({ id }) => id);
      expect(new Set(choices).size).toBe(choices.length);
      if (ask.as === 'between' || ask.as === 'this-or-that') expect(choices).toHaveLength(2);
    }
  });

  it('comes to an end with a name, whatever is chosen on the way', () => {
    // Every branch: each choice of each question that leads somewhere of its own.
    const walk = (givens: Givens, id: string | undefined, deep: number): Givens[] => {
      if (!id) return [givens];
      expect(deep).toBeLessThan(way.asks.length + 1);
      const ask = way.asks.find((one) => one.id === id) as Ask;
      const branches = (ask.choices ?? []).filter((choice) => choice.goto);
      const all = branches.length
        ? (ask.choices ?? []).map((choice) => ({ picked: [choice.id] }))
        : [given(ask)];
      return all.flatMap((one) => {
        const next = { ...givens, [id]: one };
        return walk(next, after(way, next, id) ?? undefined, deep + 1);
      });
    };
    const ends = walk({}, way.asks[0]?.id, 0);
    expect(ends.length).toBeGreaterThan(0);
    for (const givens of ends) expect(run(way, givens).answers.name).toBe('Mira');
  });
});

describe('going through a way', () => {
  const named: Givens = { kind: { picked: ['person'] }, name: { typed: 'Mira' } };

  it('asks a business other questions, and forgets nothing on the road not taken', () => {
    const before: Givens = { ...named, for: { picked: ['find-me-work'] } };
    const changed: Givens = {
      ...before,
      kind: { picked: ['business'] },
      business: { typed: 'Tide' },
    };
    expect(route(plain, changed)).not.toContain('name');
    expect(run(plain, changed).answers).toMatchObject({ kind: 'business', name: 'Tide', for: [] });
    expect(run(plain, { ...changed, kind: { picked: ['person'] } }).answers.for).toEqual([
      'Find me work',
    ]);
  });

  it('lets nobody past what can’t be left out, and everybody back to where they were', () => {
    const stand = (givens: Givens, wanted: string) => settle(plain, givens, wanted, ['pages']);
    expect(stand({}, 'pages')).toBe('kind');
    expect(stand({ kind: { picked: ['person'] } }, 'loves')).toBe('name');
    expect(stand(named, 'loves')).toBe('loves');
    expect(stand({ ...named, thing: { picked: ['nothing'] } }, 'pages')).toBe('pages');
    expect(stand(named, 'group')).toBe('kind');
    // Addresses nobody made: a word that means nothing, and a result where there is none.
    for (const word of ['you', 'anything', 'toString']) expect(stand(named, word)).toBe('kind');
  });

  it('takes a skipped question for no answer', () => {
    for (const nothing of [undefined, {}, { typed: '  ' }, { picked: [] }, { own: [] }]) {
      expect(isAnswered(nothing)).toBe(false);
    }
    expect(isAnswered({ at: 0 })).toBe(true);
  });

  it('takes back exactly the answer that is crossed out', () => {
    const givens: Givens = {
      ...named,
      loves: { picked: ['books', 'chess'], own: ['Tide tables'] },
      thing: { picked: ['words'] },
      words: { typed: 'Hello' },
    };
    const { told } = run(plain, givens);
    expect(told.map(({ line }) => line)).toEqual(['Books', 'Chess', 'Tide tables', 'Hello']);
    let left = givens;
    for (const one of told) {
      left = crossOut(left, one);
      expect(run(plain, left).told).not.toContainEqual(one);
    }
    expect(run(plain, left).answers).toMatchObject({ name: 'Mira', loves: [] });
    expect(run(plain, left).answers.words).toBeUndefined();
  });

  it('knows whom a gift is from', () => {
    const { answers } = run(gift, {
      to: { typed: 'Anna' },
      thing: { picked: ['nothing'] },
      from: { typed: 'Tom' },
    });
    expect(answers.gift).toEqual({ to: 'Anna', from: 'Tom' });
  });

  it('comes out at the result most answers point to, and at none without answers', () => {
    const name = { typed: 'Kai' };
    expect(run(kinds, { name }).result).toBeNull();
    expect(run(kinds, { name, follow: { picked: ['snail'] } }).result?.id).toBe('keep');
    expect(
      run(kinds, {
        name,
        follow: { picked: ['snail'] },
        evening: { picked: ['out'] },
        desk: { at: 10 },
      }).result?.id,
    ).toBe('wander');
  });
});

describe('an address somebody types', () => {
  it('is made whole, and only ever https', () => {
    expect(address('example.com')).toBe('https://example.com/');
    expect(address(' http://example.com/a?b=1 ')).toBe('https://example.com/a?b=1');
  });
  it.each([
    '',
    'nope',
    'two words.com',
    'javascript:alert(1)',
    'data:text/html,x',
    'https://a:b@example.com',
    'mailto:a@example.com',
    'https://localhost',
  ])('isn’t %j', (typed) => expect(address(typed)).toBeNull());
});

describe('three first pages', () => {
  const { answers, files } = run(plain, {
    kind: { picked: ['person'] },
    name: { typed: 'Mira' },
    loves: { picked: ['books', 'the-sea'] },
    thing: { picked: ['nothing'] },
  });

  it('are three different ones, the same three for the same answers, others for another round', async () => {
    const first = await firstPages(answers, files, 0);
    expect(new Set(first.map((page) => JSON.stringify([page.bands, page.things]))).size).toBe(3);
    expect(new Set(first.map((page) => page.look.colours.join())).size).toBe(3);
    expect(await firstPages(answers, files, 0)).toEqual(first);
    expect(await firstPages(answers, files, 1)).not.toEqual(first);
  });

  it('are pages the builder takes, without a word against them', async () => {
    for (const page of await firstPages(answers, files, 2)) {
      expect(check(page, shelf).filter(({ stop }) => stop)).toEqual([]);
    }
  });

  it('say a whole sentence of theirs whole, once, and as words, not as one more thing in a list', async () => {
    const said =
      'I mend bicycles in a small yard, and I love old maps and the people who drew them';
    const theirs = run(plain, {
      kind: { picked: ['person'] },
      name: { typed: 'Mira' },
      loves: { picked: ['chess'], own: [said] },
      thing: { picked: ['nothing'] },
    });
    expect(theirs.told.map(({ line }) => line)).toContain(said);
    expect(theirs.answers).toMatchObject({ loves: ['Chess'], words: said });
    for (const page of await firstPages(theirs.answers, {}, 0)) {
      const whole = JSON.stringify([page.lists, page.line, page.things.map(({ fill }) => fill)]);
      expect(whole.split(said)).toHaveLength(2);
      expect(check(page, shelf).filter(({ stop }) => stop)).toEqual([]);
    }
  });

  // Everything that can be tapped, and the longest and oddest that can be typed.
  const long = `${'Mira \u{1F41D}'.repeat(40)}\u0000\uD83D`;
  const most: Given = {
    own: Array.from({ length: 9 }, (_, at) => `${at} ${long}`),
    typed: long,
  };
  it.each(
    allWays.flatMap((way) =>
      (way.asks[0]?.choices ?? [undefined]).map((choice) => [way.id, choice?.id, way] as const),
    ),
  )('can be kept whatever somebody says: %s, %s', async (_id, first, way) => {
    const link = `${'a'.repeat(60)}.${'b'.repeat(60)}.example.com/${'ü'.repeat(200)}`;
    for (const thing of ['photo', 'link', 'words']) {
      const givens = Object.fromEntries(
        way.asks.map((ask, at): [string, Given] => [
          ask.id,
          ask.as === 'some'
            ? { ...most, picked: (ask.choices ?? []).map(({ id }) => id) }
            : ask.typed === 'link'
              ? { typed: link }
              : ask.as === 'photo'
                ? given(ask)
                : ask.as === 'type'
                  ? most
                  : { picked: [(at === 0 && first) || (ask.id === 'thing' && thing) || ''] },
        ]),
      );
      const ran = run(way, givens);
      const asked = route(way, givens).some((id) => id === 'loves' || id === 'about');
      // A sentence among what they love is read as their own words, while there is room.
      const spoken = ran.told
        .filter(({ ask }) => ask === 'loves' || ask === 'about')
        .filter(({ line }) => ran.answers.words?.includes(line));
      expect(ran.answers.loves).toHaveLength(asked ? 12 - spoken.length : 0);
      expect(ran.answers.name).toMatch(/^Mira/);
      expect(answersSchema.safeParse({ told: {}, ...ran.answers, files: [] }).error).toBe(
        undefined,
      );
      for (const page of await firstPages(ran.answers, ran.files, 0)) {
        // The photo itself follows once the page is kept.
        const { page: sent } = setAside(page, ran.files);
        expect(check(sent, shelf).filter(({ stop }) => stop)).toEqual([]);
      }
    }
  });

  it('stand with a name and nothing else, and invent nothing', async () => {
    const bare = run(plain, { name: { typed: 'Mira' }, kind: { picked: ['person'] } });
    for (const page of await firstPages(bare.answers, {}, 0)) {
      const own = page.things.filter(({ is }) => is.startsWith('own/'));
      expect(own.length).toBeGreaterThan(0);
      for (const { fill } of own) expect(fill).toEqual({ text: { $from: 'name' } });
      // An element beside it is still open: no word in it is ours, but for the name on its sign.
      for (const { is, fill } of page.things)
        if (!is.startsWith('own/'))
          expect(JSON.stringify(fill)).toMatch(
            /^\{("words":\{("\w+":\{"\$from":"name"\},?)+\})?\}$/,
          );
    }
  });
});
