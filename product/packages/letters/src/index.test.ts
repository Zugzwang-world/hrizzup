import { describe, expect, it } from 'vitest';
import {
  type Drawing,
  LETTER_WAYS,
  type LetterSet,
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
const setOf = async (name: string) => (await loadSet(name)) as LetterSet;
const ways = WAY_NAMES.filter((way) => way !== 'plain');

const ids = (parts: Part[]) => parts.flatMap((p) => (p.set.id ? [String(p.set.id)] : []));
const all = (one: Part, out: Part[] = []): Part[] => {
  out.push(one);
  for (const child of one.in) if (typeof child !== 'string') all(child, out);
  return out;
};

describe('a title', () => {
  it('is drawn in every way with every lettering, and finite', async () => {
    for (const name of SET_NAMES) {
      const set = await setOf(name);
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
    const set = await setOf('street');
    for (const way of ways) {
      const one = toText(letters('Rye & salt', set, { ...as, way })?.svg as Part);
      const two = toText(letters('Rye & salt', set, { ...as, way })?.svg as Part);
      const other = toText(letters('Rye', set, { ...as, way })?.svg as Part);
      expect(one).toBe(two);
      expect(one).not.toBe(other);
    }
  });

  it('keeps accents', async () => {
    const set = await setOf('fat');
    const bare = letters('Café', set, { ...as, way: 'print' })?.svg as Part;
    const flat = letters('Cafe', set, { ...as, way: 'print' })?.svg as Part;
    expect(toText(bare).length).toBeGreaterThan(toText(flat).length);
  });

  it('leaves scripts it has no letters for to the page’s own type', async () => {
    const set = await setOf('street');
    for (const text of ['ร้านกาแฟ', 'नमस्ते', 'Καφές', '   ']) {
      expect(writes(set, text)).toBe(false);
      expect(letters(text, set, { ...as, way: 'paint' })).toBeNull();
    }
    expect(letters('Hello', set, { ...as, way: 'plain' })).toBeNull();
    expect(letters('Hello', set, { ...as, way: 'nothing like it' })).toBeNull();
  });

  it('writes nothing of the words into the drawing', async () => {
    const set = await setOf('street');
    for (const way of ways) {
      const drawing = letters('<img src=x onerror="a()">', set, { ...as, way });
      if (drawing) expect(toText(drawing.svg)).not.toContain('onerror');
    }
  });

  it('gives two titles on one page ids that don’t meet, and points only at its own', async () => {
    const set = await setOf('toy');
    for (const way of ways) {
      const one = all(letters('Bread', set, { ...as, way })?.svg as Part);
      const two = all(letters('Butter', set, { ...as, way })?.svg as Part);
      expect(new Set(ids(one)).size, way).toBe(ids(one).length);
      expect(ids(one).filter((id) => ids(two).includes(id))).toEqual([]);
      const text = toText(letters('Bread', set, { ...as, way })?.svg as Part);
      for (const [, id] of text.matchAll(/(?:url\(#|href="#)([^)"]+)/g))
        expect(ids(one), way).toContain(id);
    }
  });

  it('has another name for every way its lines can break', async () => {
    const set = await setOf('street');
    const names = new Set<string>();
    const lines = ['People Songs in What Work Rye', 'The Long Way Home from the Sea', 'Bo & Ana'];
    for (const text of lines)
      for (const line of [6, 11.4, 16.5]) {
        const drawing = letters(text, set, { ...as, way: 'print', line, most: 7 }) as Drawing;
        const own = ids(all(drawing.svg));
        names.add(`${own[0]} ${text} ${drawing.rows}`);
      }
    expect(new Set([...names].map((one) => one.split(' ')[0])).size).toBe(names.size);
    const mine = letters('Bo', set, { ...as, way: 'paint', id: 'mine' }) as Drawing;
    expect(ids(all(mine.svg)).every((id) => id.startsWith('mine'))).toBe(true);
  });

  it('never loses a picture character or a curly quote without a word', async () => {
    const set = await setOf('street');
    for (const text of ['🎉', 'Bread 🍞', '\u0301', '\u200b'])
      expect(writes(set, text)).toBe(false);
    const straight = letters(`Zoe's "Rye" - ...`, set, { ...as, way: 'bulbs' }) as Drawing;
    const curly = letters('Zoe’s “Rye” – …', set, { ...as, way: 'bulbs' }) as Drawing;
    const bulbs = (one: Drawing) => toText(one.svg).split('hz-bulb').length;
    expect(bulbs(curly)).toBeGreaterThan(bulbs(straight) - 8);
  });

  it('turns what isn’t a colour into nothing', async () => {
    const set = await setOf('street');
    const bad = 'url(//evil.example/x)';
    for (const way of ways) {
      const mean = { ink: bad, shade: bad, second: bad, lamp: bad, ground: bad, five: [bad] };
      const drawing = letters('Rye', set, { ...as, ...mean, way }) as Drawing;
      expect(toText(drawing.svg)).not.toContain('evil');
    }
    for (const way of ['constructor', '__proto__', 'toString'])
      expect(letters('Rye', set, { ...as, way })).toBeNull();
  });

  it('is printed when it is too long for its way, and ordinary type when it is far too long', async () => {
    const set = await setOf('street');
    const long = 'The Greater Nottingham Allotment and Leisure Gardeners Association';
    const heavy = letters(long, set, { ...as, way: 'cut', line: 11 }) as Drawing;
    expect(toText(heavy.svg).length).toBeLessThan(30_000);
    expect(letters('a '.repeat(150), set, { ...as, way: 'print' })).toBeNull();
  });

  it('breaks a long line to the shape of its room', async () => {
    const set = await setOf('poster');
    const long = 'The Greater Nottingham Allotment and Leisure Gardeners Association';
    const tall = letters(long, set, { ...as, way: 'print', room: 1.9 });
    const wide = letters(long, set, { ...as, way: 'print', room: 8 });
    expect(tall?.rows).toBeGreaterThan(wide?.rows as number);
    expect(tall?.rows).toBeLessThanOrEqual(4);
  });

  it('of a size of its own takes as few lines as its width allows, evenly filled', async () => {
    const set = await setOf('street');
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
