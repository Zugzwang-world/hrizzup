import { existsSync } from 'node:fs';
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
