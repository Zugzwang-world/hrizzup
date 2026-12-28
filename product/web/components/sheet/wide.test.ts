import { describe, expect, it } from 'vitest';
import { widthOf } from './wide.ts';

describe('how wide a title is', () => {
  it('counts what stands there, not how many letters there are', () => {
    expect(widthOf('Mummy', 'grotesk')).toBeGreaterThan(widthOf('Billy', 'grotesk') * 1.5);
    expect(widthOf('WOW', 'news')).toBeGreaterThan(widthOf('oils', 'news'));
  });

  it('goes by the longest word, or by the whole', () => {
    expect(widthOf('The Radio Bench', 'serif')).toBe(widthOf('Bench', 'serif'));
    expect(widthOf('Our shop', 'serif', true)).toBeGreaterThan(widthOf('Our shop', 'serif'));
  });

  it('gives an accent no room, and every letter the same in a typewriter', () => {
    expect(widthOf('Café', 'slab')).toBe(widthOf('Cafe', 'slab'));
    expect(widthOf('Cafe\u0301', 'slab')).toBe(widthOf('Cafe', 'slab'));
    expect(widthOf('mmmm', 'mono')).toBe(widthOf('iiii', 'mono'));
  });

  it('lets scripts without spaces break where they like, and never answers nothing', () => {
    expect(widthOf('ラジオ修理のお店です', 'grotesk')).toBeLessThan(5);
    expect(widthOf('', 'grotesk')).toBeGreaterThan(0);
  });
});
