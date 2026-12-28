import { describe, expect, it } from 'vitest';
import { nearest } from './edge.tsx';

describe('the right edge that is pulled', () => {
  const tracks = { count: 3, each: 300, gap: 30, left: 100 };
  it('snaps to the column that ends nearest to the hand', () => {
    expect(nearest(tracks, 400)).toBe(1);
    expect(nearest(tracks, 560)).toBe(1);
    expect(nearest(tracks, 570)).toBe(2);
    expect(nearest(tracks, 730)).toBe(2);
    expect(nearest(tracks, 1060)).toBe(3);
  });
  it('never takes less than one column, nor more than there are', () => {
    expect(nearest(tracks, -500)).toBe(1);
    expect(nearest(tracks, 5000)).toBe(3);
  });
});
