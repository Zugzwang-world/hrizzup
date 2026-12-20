import { describe, expect, it } from 'vitest';
import { SIZE_CORPUS } from './fixtures/index.ts';
import { jsonbTextBytes } from './size.ts';

/** T14: `jsonbTextBytes` on hand-worked values (the database test T26 checks the same corpus against Postgres). */
describe('jsonbTextBytes', () => {
  it.each([
    [null, 4],
    [true, 4],
    [false, 5],
    [0, 1],
    [-5, 2],
    [0.000001, 8],
    [0.30000000000000004, 19],
    [1e20, 21],
    ['', 2],
    ['abc', 5],
    ['"', 4],
    ['\\', 4],
    ['\n', 4],
    ['\u0001', 8],
    ['\u007f', 3],
    ['é', 4],
    ['€', 5],
    ['😀', 6],
    [[], 2],
    [{}, 2],
    [[1], 3],
    [[1, 2], 6],
    [{ a: 1 }, 8],
    [{ a: 1, b: 2 }, 16],
    [[[], {}], 8],
    [{ tokens: {}, slots: {} }, 27],
  ])('%j is %i bytes', (value, bytes) => {
    expect(jsonbTextBytes(value)).toBe(bytes);
  });

  it('counts a string by its UTF-8 bytes, with the short escapes as two and other controls as six', () => {
    expect(jsonbTextBytes('\b\f\n\r\t')).toBe(2 + 5 * 2);
    expect(jsonbTextBytes('\u0001\u001f')).toBe(2 + 2 * 6);
    expect(jsonbTextBytes('日本語')).toBe(2 + 9);
  });

  it('counts a key as a string, with a colon and a space after it and a comma and a space between members', () => {
    expect(jsonbTextBytes({ é: 'é' })).toBe(1 + 4 + 2 + 4 + 1);
    expect(jsonbTextBytes([1, [2, 3]])).toBe(1 + 1 + 2 + 6 + 1);
  });

  it('has a corpus for the database to check, with every kind of value in it', () => {
    expect(SIZE_CORPUS.length).toBeGreaterThan(50);
  });

  it('refuses what is not JSON rather than guess', () => {
    expect(() => jsonbTextBytes(undefined)).toThrow(TypeError);
    expect(() => jsonbTextBytes(() => 1)).toThrow(TypeError);
  });
});
