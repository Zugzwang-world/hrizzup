import { describe, expect, it } from 'vitest';
import { ACCENTS, HANGS, STACKED, wide, widest } from './wide.ts';

describe('how wide a word stands', () => {
  it('knows a wide letter from a narrow one', () => {
    expect(wide('Sam')).toBeGreaterThan(3.5);
    expect(wide('Till')).toBeLessThan(3.5);
    expect(wide('')).toBe(1);
  });
  it('is the same however a sign over a letter is written', () => {
    expect(wide('Zoë'.normalize('NFD'))).toBe(wide('Zoë'));
  });
  it('fits a title by its widest word, not its longest', () => {
    expect(widest('Mammoth illicitly')).toBe(wide('Mammoth'));
  });
  it('sees letters that reach out of their line', () => {
    expect(ACCENTS.test('Ångström')).toBe(true);
    expect(ACCENTS.test('Zoë')).toBe(false);
    expect(STACKED.test('Nguyễn')).toBe(true);
    expect(STACKED.test('Zoë')).toBe(false);
    expect(HANGS.test('Jun')).toBe(true);
  });
});
