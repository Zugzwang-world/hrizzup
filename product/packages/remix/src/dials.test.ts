import { describe, expect, it } from 'vitest';
import { applied } from './apply.ts';
import { contrast, lch } from './colour.ts';
import { DIALS, dials, dialsOf } from './dials.ts';
import { dress } from './dress.ts';
import { bakery, empty, musician } from './fixtures/pages.ts';
import type { Page } from './page.ts';
import { roles } from './paint.ts';
import { PAINTS } from './paints.ts';
import { coloursIn } from './photo.ts';

const facts = (page: Page) =>
  JSON.stringify([
    page.name,
    page.line,
    page.facts,
    page.lists,
    page.bands,
    page.things.map(({ tone: _, ...rest }) => rest),
  ]);

describe('turning a dial', () => {
  it('sets one number of the page, and says what it did', () => {
    expect(dials(bakery, { night: 80 })).toEqual({
      ops: [{ do: 'set', at: 'look/dials/night', to: 80 }],
      says: 'Made it darker',
    });
    const dark = applied(bakery, dials(bakery, { night: 80 }).ops);
    expect(dials(dark, { night: 50 }).says).toBe('Made it as light as it was made');
    expect(dials(dark, { night: 80 }).ops).toEqual([]);
  });

  it('gives one thing dials of its own, and takes them away again in the middle', () => {
    const on = 't_photo000';
    const one = applied(bakery, dials(bakery, { worn: 90, loud: 20 }, on).ops);
    expect(one.things.find((thing) => thing.id === on)?.tone).toEqual({ worn: 90, loud: 20 });
    expect(one.look).toEqual(bakery.look);
    const back = applied(one, dials(one, { worn: 50, loud: 50 }, on).ops);
    expect(back).toEqual(bakery);
  });

  it('takes nothing that is no number, and nothing beyond its ends', () => {
    expect(dials(bakery, { night: Number.NaN }).ops).toEqual([]);
    expect(dials(bakery, { night: 1e9 }).ops).toEqual([
      { do: 'set', at: 'look/dials/night', to: 100 },
    ]);
    expect(dials(bakery, { night: 80 }, 't_nobody00').ops).toEqual([]);
  });

  it('never touches the facts, the words or the order', () => {
    for (const page of [bakery, musician, empty]) {
      for (const dial of DIALS) {
        for (const n of [0, 100]) {
          for (const on of [undefined, page.things[0]?.id]) {
            const next = applied(page, dials(page, { [dial]: n }, on).ops);
            expect(facts(next)).toBe(facts(page));
          }
        }
      }
    }
  });

  it('shows no dial that does nothing here', () => {
    // nothing is taped and nothing lies loose
    const bare = { ...bakery, look: { ...bakery.look, tie: 'bare' as const } };
    expect(dialsOf(bare)).toEqual(['night', 'loud', 'worn']);
    expect(dialsOf({ ...bare, look: { ...bare.look, tie: 'tape' } })).toEqual([...DIALS]);
    expect(dialsOf(musician)).toEqual([...DIALS]);
    // words aren't held by the page's tape
    const taped = { ...bakery, look: { ...bakery.look, tie: 'tape' as const } };
    expect(dialsOf(taped, 't_photo000')).toEqual([...DIALS]);
    expect(dialsOf(taped, 't_words000')).toEqual([]);
    expect(dialsOf(taped, 't_title000')).toEqual(['loud', 'worn']);
    expect(dialsOf(taped, 't_menu0000')).toEqual(['night', 'loud', 'worn']);
    expect(dialsOf(taped, 't_nobody00')).toEqual([]);
  });
});

/** A picture as its dots: so many of each colour. */
const picture = (...spots: [colour: string, dots: number, clear?: true][]) =>
  spots.flatMap(([colour, dots, clear]) =>
    Array.from({ length: dots }, () => [
      ...(colour.slice(1).match(/../g) ?? []).map((two) => Number.parseInt(two, 16)),
      clear ? 0 : 255,
    ]).flat(),
  );
const near = (a: string, b: string) => {
  const [one, two] = [lch(a), lch(b)];
  return Math.abs(one.l - two.l) < 0.05 && Math.abs(one.c - two.c) < 0.05;
};

describe('the colours of a picture', () => {
  it('begin with what there is most of, and name the small strong one', () => {
    const five = coloursIn(
      picture(['#e8e2d4', 500], ['#dcd6c6', 180], ['#2c2a26', 90], ['#c2321f', 14]),
    );
    expect(near(five[0], '#e8e2d4')).toBe(true);
    expect(five.some((one) => near(one, '#c2321f'))).toBe(true);
    expect(five.some((one) => near(one, '#2c2a26'))).toBe(true);
  });

  it('leave out what is cut away and what is one stray dot', () => {
    const five = coloursIn(picture(['#00ff00', 900, true], ['#23405c', 600], ['#ff00ff', 1]));
    expect(five.every((one) => near(one, '#23405c'))).toBe(true);
  });

  it('are five for a picture of nothing', () => {
    expect(coloursIn([])).toHaveLength(5);
    expect(coloursIn(picture(['#ffffff', 40, true]))).toHaveLength(5);
  });

  it('paint a page whose words can be read, whatever the picture was', () => {
    let seed = 7;
    const chance = () => {
      seed = (seed * 48271) % 2147483647;
      return seed / 2147483647;
    };
    const any = () =>
      `#${Array.from({ length: 6 }, () => Math.floor(chance() * 16).toString(16)).join('')}`;
    for (let n = 0; n < 120; n++) {
      const five = roles(
        coloursIn(
          picture(
            ...Array.from(
              { length: 6 },
              () => [any(), 1 + Math.floor(chance() * 90)] as [string, number],
            ),
          ),
        ),
      );
      expect(contrast(five[2], five[0])).toBeGreaterThanOrEqual(4.5);
      expect(contrast(five[2], five[1])).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe('the given sets of colours', () => {
  it('differ, and stay readable at both ends of every dial', () => {
    expect(new Set(PAINTS.map((one) => one.five.join())).size).toBe(PAINTS.length);
    for (const { five } of PAINTS) {
      for (const night of [0, 15, 30, 50, 65, 75, 85, 100]) {
        for (const loud of [0, 100]) {
          const now = dress({
            ...bakery.look,
            colours: [...roles(five)],
            dials: { night, loud, worn: 100, messy: 50 },
          });
          for (const words of [now.ink, now.soft, now.accentWords, now.secondWords]) {
            expect(contrast(words, now.ground)).toBeGreaterThanOrEqual(4.5);
            expect(contrast(words, now.paper)).toBeGreaterThanOrEqual(4.5);
          }
        }
      }
    }
  });
});
