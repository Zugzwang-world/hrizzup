import { describe, expect, it } from 'vitest';
import { examplesOf } from './examples.ts';
import { type Learnt, PANEL, wayId } from './package.ts';
import { WAYS } from './testing.ts';

/** What the console shows of a way: the package's own ideas, on its invented pages. */

const learnt = (ways = WAYS): Learnt => ({ version: 4, ways, dose: {}, reach: 1, struck: [] });
const [MAP, SCREEN, CLOCK] = WAYS.map((way) => wayId(way)) as [string, string, string];

describe('what a way says on pages we made up', () => {
  it('3.5 comes from the panel alone: its pages’ names, the book’s lines and nothing of anybody’s', () => {
    const names = new Set(PANEL.map(({ page }) => page.name));
    const all = examplesOf(learnt(), [MAP, SCREEN, CLOCK]);
    expect(Object.keys(all)).toEqual([MAP, SCREEN, CLOCK]);
    const shown = Object.values(all).flat();
    expect(shown.length).toBeGreaterThan(0);
    for (const example of shown) {
      expect(names.has(example.page), example.page).toBe(true);
      // A line of ours with the invented page's words in it, and nothing left to fill in.
      for (const line of [example.says, example.why]) {
        expect(line).toMatch(/^[A-Z“].*[.!?”]$/);
        expect(line).not.toMatch(/[{}]|undefined|NaN/);
      }
      expect(example.before.name).toBe(example.page);
      expect(example.before.v).toBe(2);
    }
  });

  it('gives each way up to three, on pages of different names first, and never one line twice', () => {
    for (const [way, list] of Object.entries(examplesOf(learnt(), [MAP, SCREEN, CLOCK]))) {
      expect(list.length, way).toBeLessThanOrEqual(3);
      const lines = list.map(({ page, says }) => `${page} ${says}`);
      expect(new Set(lines).size, way).toBe(lines.length);
    }
    const screen = examplesOf(learnt(), [SCREEN])[SCREEN] ?? [];
    expect(screen.length).toBeGreaterThanOrEqual(2);
    // Different pages come before a second line on one of them.
    expect(new Set(screen.slice(0, 2).map(({ page }) => page)).size).toBe(2);
  });

  it('has none for a way no invented page has room for, and none for one nobody asked about', () => {
    expect(examplesOf(learnt(), [CLOCK])[CLOCK]).toEqual([]);
    expect(examplesOf(learnt(), [])).toEqual({});
    expect(examplesOf(learnt([]), [MAP])[MAP]).toEqual([]);
    expect(examplesOf(learnt(), ['words-first'])['words-first']).toEqual([]);
  });

  it('shows the page after the idea, changed, where the idea can be carried out without asking', () => {
    const [first] = examplesOf(learnt(), [SCREEN])[SCREEN] ?? [];
    expect(first?.after).not.toBeNull();
    expect(JSON.stringify(first?.after)).not.toBe(JSON.stringify(first?.before));
    // The page it was made from stays as it was.
    expect(
      PANEL.some(({ page }) => JSON.stringify(page.bands) === JSON.stringify(first?.before.bands)),
    ).toBe(true);
  });

  it('is the same every time, and quick enough to draw on a page', () => {
    const began = performance.now();
    const once = examplesOf(learnt(), [MAP, SCREEN, CLOCK]);
    expect(performance.now() - began).toBeLessThan(2000);
    expect(examplesOf(learnt(), [MAP, SCREEN, CLOCK])).toEqual(once);
  });
});
