import { apply, clean, emptyPage, type Page } from '@hrizzup/page';
import { expect, it } from 'vitest';
import { brief, card, concepts, fits, near, order, pick, sort, suggest } from './index.ts';

const page: Page = clean({
  ...emptyPage('person', 'Mali'),
  bands: [{ id: 'b_one', room: '', way: 'one' }],
});
const answers = { kind: 'person', name: 'Mali', for: [], loves: [], told: {}, files: [] } as const;
const record = {
  key: 'test/board',
  version: 1,
  plug: 1,
  name: 'The board',
  says: 'A board',
  remix: 'all',
  fill: {},
  look: {},
  job: ['menu'],
} as const;

it('answers every call, plainly', () => {
  const said = { ...answers, for: [], loves: [], files: [] };
  expect(fits(page, said)).toEqual({ fits: true, broken: [] });
  expect(pick(said, { all: [{ ...record, job: ['menu'] }] })[0]?.is).toBe('test/board');
  const ideas = suggest(page, null, 3);
  expect(ideas.length).toBeGreaterThan(0);
  for (const idea of ideas) expect(apply(page, idea.ops).left).toEqual([]);
  expect(concepts(null, page)).toHaveLength(4);
  for (const one of concepts(null, page)) expect(apply(page, one.ops).left).toEqual([]);
  const board = card({ ...record, job: ['menu'] });
  expect(near(board, [board, { ...board, id: 'other' }]).map((one) => one.id)).toEqual(['other']);
  expect(sort({ id: 't_aaaaaaaa', is: 'test/board', ver: 1 }, board, [], null).from).toBe(board.id);
  expect(order([1, 2])).toEqual([1, 2]);
  expect(brief(page)).toBe('Mali');
});
