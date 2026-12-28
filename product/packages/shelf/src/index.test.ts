import type { ElementRecord } from '@hrizzup/page';
import { expect, it } from 'vitest';
import { pour, shelf, shelfOf } from './index.ts';

const board: ElementRecord = {
  key: 'test/board',
  version: 1,
  plug: 1,
  name: 'The board',
  says: 'A board',
  remix: 'all',
  fill: {},
  look: {},
  job: ['menu'],
  loud: 40,
  recipes: { rows: { into: 'rows', give: { what: 'name' }, least: 1 } },
};

it('finds a record by its key, and by what it is for', () => {
  const mine = shelfOf([board, { ...board, version: 2, waits: true }]);
  expect(mine.get('test/board', 1)).toBe(board);
  expect(mine.get('test/board', 9)).toBeUndefined();
  expect(mine.find({ job: 'menu' })).toEqual([board]);
  expect(mine.find({ loud: 10 })).toEqual([]);
  expect(shelf.all.length).toBe(shelf.find().length);
});

it('pours a list into the field its recipe names', () => {
  const list = { id: 'l_one', name: 'Breads', items: [{ id: 'i_1', name: 'Rye' }] };
  expect(pour(list, board)).toEqual({ rows: { $from: 'lists/l_one', as: 'rows' } });
  expect(pour({ ...list, items: [] }, board)).toEqual({});
});
