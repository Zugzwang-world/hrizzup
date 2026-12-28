import { contrast as measured } from '@hrizzup/core';
import { describe, expect, it } from 'vitest';
import {
  contrast,
  dress,
  hex,
  LAYER_NAMES,
  type Look,
  lay,
  lch,
  lean,
  least,
  type Page,
  paint,
  readable,
  roles,
  straight,
  turnRound,
  wordsOn,
} from './index.ts';

/** The same colours every run, all over the place. */
function* colours(count: number): Generator<string> {
  let seed = 20261228;
  for (let i = 0; i < count; i++) {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
    yield `#${((seed >>> 8) & 0xffffff).toString(16).padStart(6, '0')}`;
  }
}
const fives = (count: number): string[][] => {
  const all = [...colours(count * 5)];
  return Array.from({ length: count }, (_, i) => all.slice(i * 5, i * 5 + 5));
};

const LOOK: Look = {
  ground: { sort: 'paper', is: 'fine' },
  colours: ['#f4efe3', '#ffffff', '#23201c', '#c8402a', '#2b5d8a'],
  light: 'day',
  letters: { way: 'paint', set: 'street' },
  hand: 'annie',
  text: 'grotesk',
  tie: 'bare',
  dials: { night: 50, messy: 50, loud: 50, worn: 50 },
};

describe('colours', () => {
  it('come back from OKLCH as they went in', () => {
    for (const colour of colours(500)) expect(hex(lch(colour))).toBe(colour);
  });

  it('are measured as the site’s readable-text check measures them', () => {
    const all = [...colours(200)];
    for (let i = 1; i < all.length; i++) {
      const [a, b] = [all[i - 1] as string, all[i] as string];
      expect(contrast(a, b)).toBeCloseTo(measured(a as '#', b as '#'), 9);
    }
  });

  it('become readable by moving how light they are, never which colour they are', () => {
    for (const five of fives(200)) {
      const [ground, colour] = five as [string, string];
      const now = readable(colour, [ground]);
      expect(contrast(now, ground)).toBeGreaterThanOrEqual(4.5);
      const [a, b] = [lch(colour), lch(now)];
      // as far as whole numbers of red, green and blue can say it
      expect(b.c * Math.abs(Math.sin(((a.h - b.h) * Math.PI) / 180))).toBeLessThan(0.012);
      expect(contrast(wordsOn(ground), ground)).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe('painting a page out of five colours', () => {
  it('always leaves words that can be read, whatever the five are', () => {
    for (const five of fives(400)) {
      for (const side of [undefined, 'light', 'dark'] as const) {
        const [ground, paper, ink, accent, second] = roles(five, { side });
        expect(least(ink, [ground, paper]), five.join()).toBeGreaterThanOrEqual(4.5);
        expect(contrast(accent, ground), five.join()).toBeGreaterThanOrEqual(1.69);
        expect(contrast(second, ground), five.join()).toBeGreaterThanOrEqual(1.5);
      }
    }
  });

  it('keeps a wall yellow that is yellow', () => {
    const [ground] = roles(['#f2c230', '#e9e4d8', '#1f2b3a', '#c23a22', '#6f8f9f']);
    expect(lch(ground).c).toBeGreaterThan(0.12);
  });

  it('leaves a grey picture grey, with one accent', () => {
    const [ground, paper, ink, accent] = roles(['#9a9a98', '#c8c8c6', '#5e5e5c', '#2f2f2e']);
    for (const one of [ground, paper, ink]) expect(lch(one).c).toBeLessThan(0.02);
    expect(lch(accent).c).toBeGreaterThan(0.09);
  });

  it('manages with one colour, two, or none', () => {
    for (const five of [[], ['#336699'], ['#ffffff', '#ffffff'], ['#000000']]) {
      const [ground, paper, ink] = roles(five);
      expect(least(ink, [ground, paper])).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('reads short colours, leaves out how see-through one is, and drops what is none', () => {
    expect(roles(['#fff', '#ffffff80', 'red', 'url(x)', '#12345', '#000'])).toEqual(
      roles(['#ffffff', '#ffffff', '#000000']),
    );
  });

  it('is one step, and takes back a title’s own colour', () => {
    const own = { ...LOOK, letters: { way: 'paint', set: 'street', ink: '#ff0000' } };
    const { ops, says } = paint({ look: own }, ['#11151f', '#f2a33a']);
    expect(ops.map((op) => op.do)).toEqual(['set', 'cut']);
    expect(says).toBe('Painted the page in new colours');
  });

  it('turns light to dark and back', () => {
    const dark = turnRound(LOOK.colours);
    expect(lch(dark[0]).l).toBeLessThan(0.45);
    expect(lch(turnRound(dark)[0]).l).toBeGreaterThan(0.7);
  });
});

describe('a look with its dials turned', () => {
  const spots = [0, 20, 40, 50, 55, 60, 65, 70, 75, 80, 90, 100];

  // One test for each pair, so that none of them nears the time a test may take on a busy machine.
  it.each([
    [50, 50],
    [100, 100],
    [0, 0],
    [100, 0],
    [0, 100],
  ])('stays readable wherever they stand, loud %i and worn %i', (loud, worn) => {
    const looks = fives(40).map((five) => ({
      ...LOOK,
      colours: [...roles(five)] as Look['colours'],
    }));
    for (const look of looks) {
      for (const night of spots) {
        const now = dress({ ...look, dials: { night, messy: 50, loud, worn } });
        const on = [now.ground, now.paper];
        const where = `${look.colours} night ${night} loud ${loud} worn ${worn}`;
        expect(least(now.ink, on), where).toBeGreaterThanOrEqual(4.5);
        expect(least(now.soft, on), where).toBeGreaterThanOrEqual(4.5);
        expect(least(now.accentWords, on), where).toBeGreaterThanOrEqual(4.5);
        expect(least(now.secondWords, on), where).toBeGreaterThanOrEqual(4.5);
        expect(contrast(now.onAccent, now.accent), where).toBeGreaterThanOrEqual(4.5);
        expect(contrast(now.onSecond, now.second), where).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('never lets anything through that isn’t a colour', () => {
    const bad = '#000;position:fixed;background:url(//evil.example/x)';
    for (const dials of [LOOK.dials, { night: 100, messy: 100, loud: 100, worn: 100 }]) {
      const now = dress({ ...LOOK, colours: [bad, bad, bad, bad, bad], dials });
      expect(JSON.stringify(now)).not.toContain('evil');
    }
  });

  it('asks for more on cloth and walls than on a plain ground', () => {
    const plain = dress({ ...LOOK, ground: { sort: 'plain' } });
    const cloth = dress({ ...LOOK, ground: { sort: 'cloth', is: 'gingham' } });
    expect(contrast(plain.accentWords, plain.ground)).toBeLessThan(5.4);
    expect(contrast(cloth.accentWords, cloth.ground)).toBeGreaterThanOrEqual(5.6);
  });

  it('is the maker’s own in the middle', () => {
    const now = dress(LOOK);
    expect([now.ground, now.paper, now.ink, now.accent, now.second]).toEqual(LOOK.colours);
    expect([now.jump, now.wear, now.night]).toEqual([1, 0, 0]);
    expect([lean(now, 't_abc00000'), straight(now)]).toEqual([0, 1]);
  });

  it('gets darker with the clock only where the page was light', () => {
    const light = { ...LOOK, light: 'hour' as const };
    expect(lch(dress(light, { hour: 12 }).ground).l).toBeGreaterThan(0.9);
    expect(lch(dress(light, { hour: 23 }).ground).l).toBeLessThan(0.35);
    expect(dress(light, { hour: 23 }).lit).toBe(1);
    const dark = { ...light, colours: [...turnRound(LOOK.colours)] as Look['colours'] };
    expect(dress(dark, { hour: 23 }).ground).toBe(dark.colours[0]);
  });

  it('adds a thing’s own dials to the page’s', () => {
    const loose = { ...LOOK, dials: { ...LOOK.dials, messy: 100 } };
    expect(Math.abs(lean(dress(loose), 't_abc00000'))).toBeGreaterThan(1);
    // the page is loose and this one thing straight: together that is as it was made
    const both = dress(loose, { tone: { messy: 0 } });
    expect([lean(both, 't_abc00000'), straight(both)]).toEqual([0, 1]);
    // straight takes the maker's own angle away
    const stiff = dress({ ...LOOK, dials: { ...LOOK.dials, messy: 0 } });
    expect([lean(stiff, 't_abc00000'), straight(stiff)]).toEqual([0, 0]);
  });

  it('never leans so far that it leaves the page', () => {
    const loose = dress({ ...LOOK, dials: { ...LOOK.dials, messy: 100 } });
    for (let n = 0; n < 400; n++) {
      expect(Math.abs(lean(loose, `t_${n}`))).toBeLessThanOrEqual(3);
      expect(Math.abs(lean(loose, `t_${n}`, true))).toBeLessThanOrEqual(4.8);
    }
  });
});

describe('one layer of somebody’s look', () => {
  const theirs: Look = {
    ...LOOK,
    ground: { sort: 'wood', is: 'oak' },
    colours: ['#11151f', '#1a2130', '#f3efe6', '#f2a33a', '#d8443c'],
    letters: { way: 'bulbs', set: 'poster' },
    tie: 'pin',
  };

  it('comes over alone', () => {
    for (const layer of LAYER_NAMES) {
      const { ops, says } = lay({ look: LOOK }, layer, theirs);
      expect(says.length).toBeLessThanOrEqual(80);
      for (const op of ops) expect(op).toMatchObject({ do: 'set', at: `look/${layer}` });
    }
    expect(lay({ look: LOOK } satisfies Pick<Page, 'look'>, 'hand', theirs).ops).toEqual([]);
  });

  it('is the same layer when a database gives its keys back in another order', () => {
    const ground = { sort: 'wood', is: 'oak', scale: 120 } as const;
    const back = { scale: 120, is: 'oak', sort: 'wood' } as const;
    expect(lay({ look: { ...theirs, ground } }, 'ground', { ...theirs, ground: back }).ops).toEqual(
      [],
    );
  });

  it('never takes their photograph: only its colours', () => {
    const photo = { ...theirs, ground: { sort: 'photo' as const, file: 'f_theirs' } };
    const { ops } = lay({ look: LOOK }, 'ground', photo);
    expect(ops).toEqual([{ do: 'set', at: 'look/colours', to: theirs.colours }]);
  });
});
