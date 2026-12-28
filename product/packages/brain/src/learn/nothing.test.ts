import { describe, expect, it } from 'vitest';
import { type Person, people } from '../fixtures/people.ts';
import { learn } from './learn.ts';

const WHO: Readonly<Record<string, Person>> = {
  beginners: { hand: 1, most: 6, swaps: 0.4 },
  everybody: { swaps: 0.3 },
  'people with large pages': { most: 60, swaps: 0.2 },
};

/**
 * The line is one in a thousand for each way, and there are many ways: over 354 crowds of 100 to 1,000
 * invented people, three crowds taught one false way each, so about one version in a hundred has one. It
 * is a possibility in our own words, one tap strikes it, and the next days usually take it back.
 */
describe('what random people teach is nothing', { timeout: 60_000 }, () => {
  it.each([
    [50, 'beginners'],
    [50, 'everybody'],
    [50, 'people with large pages'],
    [200, 'beginners'],
    [200, 'everybody'],
    [200, 'people with large pages'],
    [1000, 'beginners'],
    [1000, 'people with large pages'],
    [3000, 'everybody'],
  ])('%i %s', (many, who) => {
    const { ways } = learn(people(many, `nothing ${who} 0`, WHO[who]), []).knowledge;
    expect(ways).toEqual([]);
  });
});
