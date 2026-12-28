import { describe, expect, it } from 'vitest';
import {
  LETTER_WAYS,
  letters,
  loadSet,
  type Part,
  SET_NAMES,
  toText,
  WAY_NAMES,
  writes,
} from './index.ts';

const five = ['#f4efe3', '#ffffff', '#23201c', '#c8402a', '#2b5d8a'];
const as = { ink: '#c8402a', shade: '#40140c', ground: '#f4efe3', five, room: 3 };
const ways = WAY_NAMES.filter((way) => way !== 'plain');

const all = (one: Part, out: Part[] = []): Part[] => {
  out.push(one);
  for (const child of one.in) if (typeof child !== 'string') all(child, out);
  return out;
};

describe('a title', () => {
  it('is drawn in every way with every lettering, and finite', async () => {
    for (const name of SET_NAMES) {
      const set = await loadSet(name);
      for (const way of ways) {
        const drawing = letters('Baked before you wake', set, { ...as, way, worn: 0.4 });
        expect(drawing, `${way} ${name}`).not.toBeNull();
        const text = toText((drawing as NonNullable<typeof drawing>).svg);
        expect(text, `${way} ${name}`).not.toMatch(/NaN|undefined|Infinity/);
        expect(text.length, `${way} ${name}`).toBeLessThan(60_000);
        expect(drawing?.ratio).toBeGreaterThan(0.2);
        expect(drawing?.cap).toBeGreaterThan(0);
        expect(drawing?.cap).toBeLessThan(1);
      }
    }
  });

  it('is the same drawing for the same words, and another for others', async () => {
    const set = await loadSet('street');
    for (const way of ways) {
      const one = toText(letters('Rye & salt', set, { ...as, way })?.svg as Part);
      const two = toText(letters('Rye & salt', set, { ...as, way })?.svg as Part);
      const other = toText(letters('Rye', set, { ...as, way })?.svg as Part);
      expect(one).toBe(two);
      expect(one).not.toBe(other);
    }
  });

  it('keeps accents', async () => {
    const set = await loadSet('fat');
    const bare = letters('Café', set, { ...as, way: 'print' })?.svg as Part;
    const flat = letters('Cafe', set, { ...as, way: 'print' })?.svg as Part;
    expect(toText(bare).length).toBeGreaterThan(toText(flat).length);
  });

  it('leaves scripts it has no letters for to the page’s own type', async () => {
    const set = await loadSet('street');
    for (const text of ['ร้านกาแฟ', 'नमस्ते', 'Καφές', '   ']) {
      expect(writes(set, text)).toBe(false);
      expect(letters(text, set, { ...as, way: 'paint' })).toBeNull();
    }
    expect(letters('Hello', set, { ...as, way: 'plain' })).toBeNull();
    expect(letters('Hello', set, { ...as, way: 'nothing like it' })).toBeNull();
  });

  it('writes nothing of the words into the drawing', async () => {
    const set = await loadSet('street');
    for (const way of ways) {
      const drawing = letters('<img src=x onerror="a()">', set, { ...as, way });
      if (drawing) expect(toText(drawing.svg)).not.toContain('onerror');
    }
  });

  it('gives two titles on one page ids that don’t meet, and points only at its own', async () => {
    const set = await loadSet('toy');
    for (const way of ways) {
      const one = all(letters('Bread', set, { ...as, way })?.svg as Part);
      const two = all(letters('Butter', set, { ...as, way })?.svg as Part);
      const ids = (parts: Part[]) => parts.flatMap((p) => (p.set.id ? [String(p.set.id)] : []));
      expect(new Set(ids(one)).size, way).toBe(ids(one).length);
      expect(ids(one).filter((id) => ids(two).includes(id))).toEqual([]);
      const text = toText(letters('Bread', set, { ...as, way })?.svg as Part);
      for (const [, id] of text.matchAll(/(?:url\(#|href="#)([^)"]+)/g))
        expect(ids(one), way).toContain(id);
    }
  });

  it('breaks a long line to the shape of its room', async () => {
    const set = await loadSet('poster');
    const long = 'The Greater Nottingham Allotment and Leisure Gardeners Association';
    const tall = letters(long, set, { ...as, way: 'print', room: 1.9 });
    const wide = letters(long, set, { ...as, way: 'print', room: 8 });
    expect(tall?.rows).toBeGreaterThan(wide?.rows as number);
    expect(tall?.rows).toBeLessThanOrEqual(4);
  });

  it('of a size of its own takes as few lines as its width allows, evenly filled', async () => {
    const set = await loadSet('street');
    const rows = (text: string, line: number) =>
      letters(text, set, { ...as, way: 'print', line, most: 6 })?.rows;
    expect(rows('Small Hours', 14)).toBe(1);
    expect(rows('Small Hours', 6)).toBe(2);
    expect(rows('The Long Way Home from the Sea', 9)).toBeGreaterThan(2);
    // one word that is too long is made smaller, never cut
    expect(rows('Donaudampfschifffahrtsgesellschaft', 6)).toBe(1);
  });

  it('has a label and a likeness for every way', () => {
    for (const way of WAY_NAMES) expect(LETTER_WAYS[way].like.length).toBeGreaterThan(5);
  });
});
