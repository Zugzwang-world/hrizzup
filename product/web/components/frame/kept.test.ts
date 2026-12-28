import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { keep, keptOf } from './kept.ts';

const store = new Map<string, string>();
beforeEach(() => {
  store.clear();
  vi.stubGlobal('localStorage', {
    getItem: (name: string) => store.get(name) ?? null,
    setItem: (name: string, what: string) => store.set(name, what),
  });
});
afterEach(() => vi.unstubAllGlobals());

const here = { page: 'mo', thing: 't_1', element: 'core/release' };

it('gives back what this element kept, in this thing, on this page', () => {
  keep(here, { track: 3 });
  expect(keptOf(here)).toEqual({ track: 3 });
  // a copied page keeps its things' ids, and another element can take a thing's place
  for (const other of [{ page: 'ana' }, { thing: 't_2' }, { element: 'small/board' }])
    expect(keptOf({ ...here, ...other })).toBeNull();
});

it('forgets, and goes on, where a browser keeps nothing or something else wrote there', () => {
  keep(here, 1);
  for (const name of store.keys()) store.set(name, '{not json');
  expect(keptOf(here)).toBeNull();
  vi.stubGlobal('localStorage', undefined);
  expect(() => keep(here, 1)).not.toThrow();
  expect(keptOf(here)).toBeNull();
});
