import { reservedSlugs } from '@hrizzup/core';
import { describe, expect, it } from 'vitest';
import { isRoomWord, roomWord } from './room-word.ts';

describe('a room’s word', () => {
  it('is its name, as an address holds it', () => {
    expect(roomWord('Our story')).toBe('our-story');
    expect(roomWord('  Crème brûlée! ')).toBe('creme-brulee');
    expect(roomWord('2026')).toBe('page-2026');
    expect(roomWord('ร้านของเรา')).toBe('page');
    expect(roomWord('')).toBe('page');
  });

  it('is never one the site keeps, nor one of the page’s other rooms', () => {
    for (const word of reservedSlugs) expect(roomWord(word)).toBe(`${word}-page`);
    expect(roomWord('Story', ['story'])).toBe('story-2');
    expect(roomWord('Story', ['story', 'story-2'])).toBe('story-3');
  });

  it('is always a word a room can stand at', () => {
    const names = [
      'a'.repeat(60),
      `${'ab '.repeat(20)}`,
      '9'.repeat(40),
      '--',
      'x',
      `${'a'.repeat(29)} b`,
    ];
    for (const name of names) {
      const others: string[] = [];
      for (let i = 0; i < 12; i += 1) {
        const word = roomWord(name, others);
        expect(isRoomWord(word), word).toBe(true);
        others.push(word);
      }
    }
  });
});
