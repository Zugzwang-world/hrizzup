import { describe, expect, it } from 'vitest';
import { bestLines, inPieces } from './lines.ts';

/** Letters all alike: half as wide as they are tall. */
const measure = (line: string) => ({ wide: line.length * 0.5, left: 0, up: 0.7, down: 0 });
const room = { wide: 178, tall: 170 };
const linesOf = (words: string) => bestLines(words.split(' '), room, measure).lines;

describe('letters from edge to edge', () => {
  it('keeps every word, in its order', () => {
    for (const words of ['Bo', 'The Bicycle Clinic', 'a b c d e f g h i j k l']) {
      expect(
        linesOf(words)
          .map(({ text }) => text)
          .join(' '),
      ).toBe(words);
    }
  });

  it('never grows out of the room', () => {
    for (const words of ['Bo', 'I am', 'one two three four five six', 'incomprehensibilities']) {
      const set = bestLines(words.split(' '), room, measure);
      expect(set.tall).toBeLessThanOrEqual(room.tall + 0.01);
      for (const { text, size } of set.lines) {
        expect(measure(text).wide * size).toBeLessThanOrEqual(room.wide + 0.01);
      }
    }
  });

  it('doesn’t blow a little word up between long ones', () => {
    expect(linesOf('Hana draws on people').some(({ text }) => text === 'on')).toBe(false);
  });

  it('has nothing to set without words', () => {
    expect(bestLines([], room, measure).lines).toEqual([]);
  });

  it('breaks only a word that would be a hairline', () => {
    expect(inPieces(' The  incomprehensibilities ')).toEqual(['The', 'incomprehensibilities']);
    const long = 'Siebenhundertsiebenundsiebzigtausend';
    const pieces = inPieces(`Mika ${long}`);
    expect(pieces.length).toBeGreaterThan(2);
    // On one line or on several, nothing comes between its letters.
    const { lines } = bestLines(pieces, room, measure);
    expect(lines.map(({ text }) => text.replaceAll('\u2060', '')).join('')).toContain(long);
  });
});
