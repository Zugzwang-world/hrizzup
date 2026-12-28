import { existsSync, readFileSync } from 'node:fs';
import { contrast, dress, GROUND_NAMES, type Look } from '@hrizzup/remix';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

// next/font is a compiler's job; outside of Next.js its name is enough
vi.mock('next/font/local', () => ({
  default: (from: { src: string | { path: string }[] }) => ({
    style: { fontFamily: typeof from.src === 'string' ? from.src : from.src[0]?.path },
  }),
}));

const { GROUND_ART } = await import('./art.ts');
const { groundStyle, lookStyle } = await import('./ground.ts');
const { pageDials, placeDials, thingDials } = await import('./hold.ts');
const { LookPicks } = await import('./look-picks.tsx');
const { Letters, lettersOf } = await import('./letters.tsx');
const { FACES, HAND_FACES } = await import('./type.ts');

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
const now = dress(LOOK);
const title = (text: string, more = {}) =>
  renderToStaticMarkup(createElement(Letters, { ...lettersOf(LOOK, now), text, ...more }));

describe('a title on a page', () => {
  it('is in the first HTML, with its words beside the drawing', () => {
    const html = title('Small Hours', { as: 'h1' });
    expect(html).toMatch(/^<h1 /);
    expect(html).toContain('>Small Hours</span>');
    expect(html).toContain('<svg viewBox=');
    expect(html).not.toContain('template');
  });

  it('is ordinary type where its lettering can’t write it, or where there is none', () => {
    for (const html of [
      title('ร้านกาแฟ'),
      title('Hello', { way: 'plain' }),
      title('Hi', { way: 'x' }),
    ]) {
      expect(html).not.toContain('<svg');
    }
  });

  it('never lets words become markup', () => {
    const html = title('<script>a()</script>');
    expect(html).not.toContain('<script');
    expect(html).toContain('&lt;script&gt;');
  });

  it('keeps its colour readable, and is ordinary type on a phone when one word is endless', () => {
    const own = (ink: string) =>
      lettersOf({ letters: { way: 'print', set: 'street', ink } }, now).ink;
    expect(contrast(own('#f4efe3'), now.ground)).toBeGreaterThanOrEqual(4.5);
    expect(own('url(//evil.example)')).toMatch(/^#[0-9a-f]{6}$/);
    const html = title('Donaudampfschifffahrtsgesellschaft', { size: 'big' });
    expect(html.split('<svg').length - 1).toBe(1);
    expect(html).toMatch(/aria-hidden="true"><span class="[^"]*plain/);
  });

  it('gives the phone’s drawing and the laptop’s names of their own', () => {
    for (const way of ['print', 'paint', 'cut', 'bulbs']) {
      const html = title('People Songs in What Work Rye', { way });
      const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id);
      expect(new Set(ids).size, way).toBe(ids.length);
    }
  });

  it('draws once where a phone and a laptop break it alike, twice where they don’t', () => {
    const drawings = (text: string) => title(text, { size: 'normal' }).split('<svg').length - 1;
    expect(drawings('Bo')).toBe(1);
    expect(drawings('The Long Way Home from the Sea')).toBe(2);
  });
});

describe('grounds and typefaces', () => {
  it('has a picture for every ground, and a file for every face', () => {
    expect(Object.keys(GROUND_ART).sort()).toEqual([...GROUND_NAMES].sort());
    for (const { family } of [...Object.values(FACES), ...Object.values(HAND_FACES)])
      expect(existsSync(new URL(family, import.meta.url)), family).toBe(true);
  });

  it('keeps the colour the words were checked against under every ground', () => {
    for (const is of [...GROUND_NAMES, 'nothing like it'])
      expect(groundStyle({ sort: 'paper', is }, now).backgroundColor).toBe(now.ground);
    expect(groundStyle({ sort: 'plain', is: 'accent' }, now)).toEqual({
      backgroundColor: now.accent,
    });
    expect(groundStyle({ sort: 'photo', file: 'f_1' }, now)).toEqual({
      backgroundColor: now.ground,
    });
  });

  it('puts an address into CSS only as a quoted one', () => {
    const { backgroundImage } = groundStyle({ sort: 'photo' }, now, 'https://a.b/x")};body{}');
    expect(backgroundImage).toBe('url("https://a.b/x\\")};body{}")');
  });

  it('gives a look as variables', () => {
    expect(lookStyle(LOOK)['--page-ink']).toBe('#23201c');
  });
});

describe('what holds a thing, and what its dials do to it', () => {
  const photo = { id: 't_photo', is: 'own/picture' };
  const words = { id: 't_words', is: 'own/words' };
  const turned = (dials: Partial<Look['dials']>, more: Partial<Look> = {}): Look => ({
    ...LOOK,
    ...more,
    dials: { ...LOOK.dials, ...dials },
  });
  const held = (thing: Parameters<typeof thingDials>[0], look: Look, loose = false) =>
    thingDials(thing, look, dress(look), loose);

  it('is nothing at all in the middle', () => {
    expect(pageDials(now)['data-dials']).toBeUndefined();
    expect(held(photo, LOOK)).toEqual({
      tie: 'bare',
      note: false,
      torn: undefined,
      data: { 'data-tie': 'bare', 'data-worn': undefined, 'data-dials': undefined },
      style: {},
    });
  });

  it('tapes pictures when the page does, and words only when somebody says so', () => {
    const look = turned({}, { tie: 'tape' });
    expect(held(photo, look).tie).toBe('tape');
    expect(held(words, look)).toMatchObject({ tie: 'bare', note: false });
    expect(held({ ...words, tie: 'pin' }, look)).toMatchObject({ tie: 'pin', note: true });
    // something cut out has no paper of its own
    expect(held({ id: 't_cut', is: 'own/cut', tie: 'tape' }, look).note).toBe(false);
  });

  it('leans what is taped or lies loose, and nothing else', () => {
    const loose = turned({ messy: 100 });
    expect(held(photo, loose).style).not.toHaveProperty('--lean');
    expect(held(photo, loose, true).style).toHaveProperty('--lean');
    expect(held(photo, turned({ messy: 100 }, { tie: 'tape' })).style).toHaveProperty('--lean');
    expect(held(photo, turned({ messy: 100 }, { tie: 'frame' })).style).not.toHaveProperty(
      '--lean',
    );
    // the same every time it is drawn
    expect(held(photo, loose, true)).toEqual(held(photo, loose, true));
  });

  it('tears only what somebody’s hand put there, or what lies loose', () => {
    const torn = (tie: Look['tie'], loose = false) =>
      Array.from({ length: 60 }, (_, n) =>
        held({ id: `t_${n}`, is: 'own/picture' }, turned({ messy: 100 }, { tie }), loose),
      ).filter((one) => one.torn).length;
    expect([torn('bare'), torn('stitch'), torn('frame')]).toEqual([0, 0, 0]);
    expect(torn('tape')).toBeGreaterThan(20);
    expect(torn('bare', true)).toBeGreaterThan(20);
  });

  it('puts things straight that somebody stuck on crooked', () => {
    const turn = (messy: number) =>
      Math.abs(
        Number.parseFloat(
          String(held(photo, turned({ messy }, { tie: 'tape' })).style['--tape-turn']),
        ),
      );
    expect(turn(50)).toBeGreaterThan(0);
    expect(turn(0)).toBe(0);
    // and one thing in a loose band by itself, whatever the page does
    expect(placeDials({}, LOOK)).toEqual({});
    expect(placeDials({ tone: { messy: 0 } }, LOOK)).toEqual({ '--straight': 0 });
    expect(placeDials({ tone: { messy: 25 } }, LOOK)).toEqual({ '--straight': 0.5 });
  });

  it('gives a thing its own dials on top of the page’s', () => {
    const one = held({ ...photo, tone: { worn: 100 } }, LOOK);
    expect(one.data).toMatchObject({ 'data-worn': '', 'data-dials': '' });
    expect(one.style).toMatchObject({ '--wear': 1 });
  });

  it('never puts a filter on an element that runs', () => {
    const css = readFileSync(new URL('./hold.css', import.meta.url), 'utf8');
    const filtered = css
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .split('}')
      .filter((rule) => /\bfilter:/.test(rule))
      // every single one of a list, and a comma inside `:is(…)` parts nothing
      .flatMap((rule) => (rule.split('{').at(-2) ?? '').split(/,(?![^(]*\))/));
    expect(filtered.length).toBeGreaterThan(3);
    for (const selector of filtered) expect(selector.trim()).toMatch(/(img|::before|::after)$/);
  });
});

describe('the pickers of the Look drawer', () => {
  it('are in the first HTML, with every dial named and only those that do something', () => {
    const page = {
      v: 2 as const,
      kind: 'person' as const,
      name: 'Example',
      line: '',
      facts: {},
      lists: [],
      look: LOOK,
      rooms: [],
      bands: [],
      things: [],
      open: false,
    };
    const html = renderToStaticMarkup(
      createElement(LookPicks, { page, pictures: [], step: () => {} }),
    );
    expect(html.match(/type="range"/g)).toHaveLength(3);
    expect(html).toContain('aria-valuetext="As it was made"');
    expect(html).not.toContain('Loose');
  });
});
