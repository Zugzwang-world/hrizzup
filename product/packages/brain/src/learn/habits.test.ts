import { describe, expect, it } from 'vitest';
import { type Habit, people } from '../fixtures/people.ts';
import { type LearntWay, wayId } from '../ways.ts';
import { learn } from './learn.ts';

describe('what four in ten do of what pages often hold', { timeout: 60_000 }, () => {
  it.each<[Habit['way'], people: number, of: number, least: number]>([
    [['beside', 'link', 'picture'], 100, 6, 2],
    [['beside', 'link', 'picture'], 200, 3, 3],
    [['band', 'picture', 'grid'], 200, 3, 2],
    [['band', 'picture', 'grid'], 400, 2, 2],
    [['beside', 'map', 'words'], 400, 2, 2],
  ])('%j shows among %i people', (way, many, of, least) => {
    const id = wayId([...way, 0, []] as unknown as LearntWay);
    const shown = Array.from({ length: of }, (_, seed) =>
      learn(people(many, `habit ${seed}`, { habits: [{ way, share: 0.4 }] }), []),
    ).filter(({ knowledge }) => knowledge.ways.some((one) => wayId(one) === id));
    expect(shown.length).toBeGreaterThanOrEqual(least);
  });
});
