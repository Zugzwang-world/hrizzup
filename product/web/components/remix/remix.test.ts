import { existsSync, readFileSync } from 'node:fs';
import { contrast, dress, GROUND_NAMES, type Look } from '@hrizzup/remix';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { GROUND_ART } from './art.ts';
import { groundStyle, lookStyle } from './ground.ts';
import { Letters, lettersOf } from './letters.tsx';
import { FACES, fetchFace, HAND_FACES } from './type.ts';

function SetInRound() {
  fetchFace(FACES.round);
  return createElement('p', null, 'Hello');
}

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
  it('has a picture for every ground', () => {
    expect(Object.keys(GROUND_ART).sort()).toEqual([...GROUND_NAMES].sort());
  });

  it('has the files of every face, each declared under the name it is used by', () => {
    const declared = readFileSync(new URL('./type.css', import.meta.url), 'utf8');
    const blocks = declared.split('@font-face').slice(1);
    for (const { family, files } of [...Object.values(FACES), ...Object.values(HAND_FACES)]) {
      const [own, next] = [...family.matchAll(/'(hz [^']+)'/g)].map(([, name]) => name);
      const mine = blocks.filter((block) => block.includes(`font-family: "${own}";`));
      expect(mine, family).toHaveLength(files.length);
      for (const file of files) {
        expect(existsSync(new URL(file)), file).toBe(true);
        const name = file.split('/').at(-1);
        expect(
          mine.some((block) => block.includes(`url("./type/${name}")`)),
          file,
        ).toBe(true);
      }
      if (next) expect(declared).toContain(`font-family: "${next}";`);
    }
  });

  it('asks for a face’s files ahead, so a page’s first paint has its own letters', () => {
    const drawn = renderToStaticMarkup(createElement(SetInRound));
    expect(drawn.match(/<link rel="preload"[^>]*as="font"[^>]*>/g)).toHaveLength(2);
    expect(drawn).toMatch(/round-heavy\.woff2[^>]*crossorigin/i);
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
