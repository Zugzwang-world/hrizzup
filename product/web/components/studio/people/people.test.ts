import { describe, expect, it } from 'vitest';
import { people } from '@/content/words/people.ts';
import { today, whenOf } from '../days.ts';
import { pieces } from './words-with-links.ts';

const said = (text: string) =>
  pieces(text).map((one) => (one.url ? [one.says, one.url.href] : one.says));

describe('links in a message', () => {
  it('finds them among the words and leaves the full stop to the sentence', () => {
    expect(said('Look at https://lamps.example.org/green. It hums.')).toEqual([
      'Look at ',
      ['https://lamps.example.org/green', 'https://lamps.example.org/green'],
      '. It hums.',
    ]);
    expect(said('(www.example.com/a)')).toEqual([
      '(',
      ['www.example.com/a', 'https://www.example.com/a'],
      ')',
    ]);
  });

  it('gives back every letter that was written', () => {
    const text = 'a https://a.example/?q=1&b=2, b www.b.example c\nhttps://c.example';
    expect(
      pieces(text)
        .map((one) => one.says)
        .join(''),
    ).toBe(text);
    expect(pieces('')).toEqual([]);
  });

  it('makes nothing to tap out of anything but a web address', () => {
    for (const text of [
      'javascript:alert(1)',
      'data:text/html,hello',
      'ftp://example.com',
      'www.',
      'https://',
      'see file.html',
    ])
      expect(said(text)).toEqual([text]);
  });

  it('shows the real host, whatever stands in front of it', () => {
    const [one] = pieces('https://hrizzup.com@evil.example/x');
    expect(one?.url?.host).toBe('evil.example');
    // Letters from another alphabet that look like ours are written out.
    expect(pieces('https://hrіzzup.com')[0]?.url?.host).toMatch(/^xn--/);
  });
});

describe('when something came', () => {
  const now = new Date(2026, 11, 30, 9, 5);
  const at = (...day: [number, number, number, number?, number?]) => new Date(...day).toISOString();
  it('says the clock today, the day this week, and the date before that', () => {
    expect(whenOf(at(2026, 11, 30, 8, 4), now)).toBe('08:04');
    expect(whenOf(at(2026, 11, 29, 23, 59), now)).toBe('Yesterday');
    expect(whenOf(at(2026, 11, 26, 12), now)).toBe('Saturday');
    expect(whenOf(at(2026, 10, 2), now)).toBe('2 November');
    expect(whenOf(at(2025, 10, 2), now)).toBe('2 November 2025');
    expect(whenOf('never', now)).toBe('');
    // A clock that runs a minute behind the server's.
    expect(whenOf(at(2026, 11, 30, 9, 6), now)).toBe('09:06');
  });
  it('knows today as a field for days wants it', () => {
    expect(today(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});

describe('the words about other people', () => {
  const lines: string[] = [];
  const walk = (one: unknown): void => {
    if (typeof one === 'string') lines.push(one);
    else if (typeof one === 'function') lines.push(String(one('Mali', 'Anna')));
    else if (one && typeof one === 'object') for (const each of Object.values(one)) walk(each);
  };
  walk(people);
  it('never guess whether somebody is a she or a he, and never shout', () => {
    for (const line of lines)
      expect(line).not.toMatch(/\b(she|he|her|his|him|hers)\b|!|\b(oops|sorry)\b/i);
  });
});
