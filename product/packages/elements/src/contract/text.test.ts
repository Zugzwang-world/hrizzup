import { describe, expect, it } from 'vitest';
import { TEXT_CORPUS } from './fixtures/index.ts';
import { textOk } from './text.ts';

/** T11: the text rules, on emoji, joiners, invisible characters, new lines and lengths. */
describe('textOk', () => {
  it.each([
    '😀',
    '❤️',
    '👍🏽',
    '👨‍👩‍👧‍👦',
    '🏳️‍🌈',
    '🇬🇧',
    'café',
    '日本語',
    'a & b < c',
    '☾ tonight’s moon ☾',
    'a b',
  ])('accepts %s as a line and as plain text', (value) => {
    expect(textOk(value, 'one_line')).toBe(true);
    expect(textOk(value, 'plain_text')).toBe(true);
  });

  it.each([
    ['a joiner after ASCII', 'a\u200D'],
    ['a joiner before ASCII', '\u200Da'],
    ['a joiner at the end of an emoji', '👨\u200D'],
    ['two joiners in a row', '👨\u200D\u200D👩'],
    ['stacked variation selectors', '\uFE0F\uFE0F'],
    ['a zero-width space', 'a\u200Bb'],
    ['a direction override (U+202E)', 'a\u202Eb'],
    ['a byte order mark', 'a\uFEFFb'],
    ['a soft hyphen', 'a\u00ADb'],
    ['a private-use character', 'a\uE000b'],
    ['a private-use character of plane 15', `a${String.fromCodePoint(0xf0000)}b`],
    ['a tag character', `a${String.fromCodePoint(0xe0041)}b`],
    ['a leading space', ' a'],
    ['a trailing space', 'a '],
    ['nothing', ''],
    ['a tab', 'a\tb'],
    ['a carriage return', 'a\rb'],
    ['a control character', 'a\u0001b'],
  ])('refuses %s, as a line and as plain text', (_name, value) => {
    expect(textOk(value, 'one_line')).toBe(false);
    expect(textOk(value, 'plain_text')).toBe(false);
  });

  it('keeps new lines out of a line but lets plain text hold them inside, never at an end', () => {
    expect(textOk('two\nlines', 'one_line')).toBe(false);
    expect(textOk('two\nlines', 'plain_text')).toBe(true);
    expect(textOk('a\n\nb', 'plain_text')).toBe(true);
    expect(textOk('\nleading', 'plain_text')).toBe(false);
    expect(textOk('trailing\n', 'plain_text')).toBe(false);
  });

  it('counts a line by characters: 300 are in, 301 are out', () => {
    expect(textOk('x'.repeat(300), 'one_line')).toBe(true);
    expect(textOk('x'.repeat(301), 'one_line')).toBe(false);
    expect(textOk('😀'.repeat(300), 'one_line')).toBe(true);
    expect(textOk('😀'.repeat(301), 'one_line')).toBe(false);
  });

  it('counts plain text by characters: 5,000 are in, 5,001 are out', () => {
    expect(textOk('x'.repeat(5000), 'plain_text')).toBe(true);
    expect(textOk('x'.repeat(5001), 'plain_text')).toBe(false);
  });

  it('refuses what is not a string', () => {
    expect(textOk(1 as unknown as string, 'one_line')).toBe(false);
  });

  it('has a corpus for the database to check, with both kinds of text', () => {
    expect(TEXT_CORPUS.length).toBeGreaterThan(100);
    expect(TEXT_CORPUS.some((value) => textOk(value, 'one_line'))).toBe(true);
    expect(TEXT_CORPUS.some((value) => !textOk(value, 'one_line'))).toBe(true);
    expect(
      TEXT_CORPUS.some((value) => !textOk(value, 'one_line') && textOk(value, 'plain_text')),
    ).toBe(true);
  });
});
