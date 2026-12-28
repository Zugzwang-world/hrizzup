import { describe, expect, it } from 'vitest';
import { FULL, rows, type Share } from './rows.ts';

/** The rows a list of shares makes, as a browser wraps them. */
function wrapped(shares: readonly Share[]): Share[][] {
  const made: Share[][] = [[]];
  let full = 0;
  for (const share of shares) {
    if (full + share.width > 100.01) {
      made.push([]);
      full = 0;
    }
    made.at(-1)?.push(share);
    full += share.width;
  }
  return made;
}

const TALL = 0.63;
const WIDE = 1.6;

describe('the rows of a wall', () => {
  it('fills every row, and gives every gap away exactly once', () => {
    const ratios = [WIDE, TALL, TALL, WIDE, TALL, TALL, WIDE, TALL, TALL, WIDE];
    for (const full of Object.values(FULL)) {
      for (const row of wrapped(rows(ratios, full))) {
        expect(row.reduce((sum, { width }) => sum + width, 0)).toBeCloseTo(100, 5);
        expect(row.reduce((sum, { gaps }) => sum + gaps, 0)).toBeCloseTo(row.length - 1, 5);
      }
    }
  });

  it('never leaves one tall thing alone under a full row', () => {
    for (let many = 4; many < 40; many += 1) {
      const ratios = Array.from({ length: many }, (_, at) => (at % 3 === 0 ? WIDE : TALL));
      const last = wrapped(rows(ratios, FULL.laptop)).at(-1);
      expect(last?.length).toBeGreaterThan(1);
    }
  });

  it('puts two tall ones beside each other on a phone', () => {
    const [one, two] = rows([TALL, TALL], FULL.phone);
    expect(one?.width).toBeCloseTo(50);
    expect(two?.width).toBeCloseTo(50);
  });

  it('never puts so many in a row that they are too small to see', () => {
    const ratios = Array.from({ length: 24 }, (_, at) => (at % 5 === 0 ? 1.2 : 0.5));
    for (const full of Object.values(FULL)) {
      for (const row of wrapped(rows(ratios, full))) {
        expect(row.length).toBeLessThanOrEqual(full.most);
      }
    }
  });

  it('leaves room beside too little, instead of blowing it up', () => {
    const [one] = rows([TALL], FULL.laptop);
    expect(one?.width).toBeLessThan(30);
  });

  it('has nothing to do for an empty wall', () => {
    expect(rows([], FULL.phone)).toEqual([]);
  });
});
