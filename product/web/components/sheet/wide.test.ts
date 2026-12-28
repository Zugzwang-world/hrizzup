import { describe, expect, it } from 'vitest';
import { ACCENTS, asBigAsItGoes, HANGS, STACKED, widthOf, widthsOf } from './wide.ts';

describe('how wide a title is', () => {
  it('counts what stands there, not how many letters there are', () => {
    expect(widthOf('Mummy', 'grotesk')).toBeGreaterThan(widthOf('Billy', 'grotesk') * 1.5);
    expect(widthOf('WOW', 'news')).toBeGreaterThan(widthOf('oils', 'news'));
  });

  it('goes by the longest word, or by as many lines as there are', () => {
    expect(widthOf('The Radio Bench', 'serif')).toBe(widthOf('Bench', 'serif'));
    const [one, two, three, ...none] = widthsOf('The Radio Bench', 'serif', 8);
    expect(one).toBeGreaterThan(two ?? 0);
    expect(two).toBeGreaterThan(three ?? 0);
    expect(three).toBe(widthOf('Bench', 'serif'));
    expect(none).toEqual([]);
  });

  it('fits a huge title to the screen by the lines that let it be largest, and leaves a short one on one', () => {
    expect(asBigAsItGoes('The Radio Bench', 'serif').match(/min/g)).toHaveLength(3);
    expect(asBigAsItGoes('Our shop', 'serif')).toMatch(
      /^min\(97cqi \/ [\d.]+, var\(--screen\) \* [\d.]+\)$/,
    );
    expect(asBigAsItGoes('Our shop', 'serif', 0.9, true).match(/min/g)).toHaveLength(2);
    expect(asBigAsItGoes('', 'serif')).toMatch(/^min/);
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

  it('sees letters that reach out of their line', () => {
    expect(ACCENTS.test('Ångström')).toBe(true);
    expect(ACCENTS.test('Zoë')).toBe(false);
    expect(STACKED.test('Nguyễn')).toBe(true);
    expect(STACKED.test('Zoë')).toBe(false);
    expect(HANGS.test('Jun')).toBe(true);
  });
});
