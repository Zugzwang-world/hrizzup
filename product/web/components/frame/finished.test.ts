import type { Recipe } from '@hrizzup/shelf';
import { describe, expect, it } from 'vitest';
import { finished } from './finished.ts';
import { nameFor } from './take.ts';

const board: Recipe = { as: 'board', to: 'trains', takes: 'list', map: { town: 'name' } };
const page = {
  name: 'Mo',
  line: 'I mend clocks',
  facts: { hours: { zone: 'Asia/Bangkok' }, city: 'Chiang Mai' },
  lists: [{ id: 'l_1', items: [{ id: 'i1', name: 'Lamphun' }] }],
  look: { light: 'day', colours: ['#fff'] },
};

describe('what an element is given', () => {
  it('has every "from my page" filled in', () => {
    const fill = {
      trains: { $from: 'lists/l_1', as: 'board' },
      raw: { $from: 'lists/l_1' },
      words: { title: { $from: 'name' }, city: { $from: 'facts/city' }, own: 'mine' },
      gone: { $from: 'lists/l_9' },
      nothing: { $from: 'facts/none/deeper' },
    };
    expect(finished(page, fill, { recipes: [board] })).toEqual({
      trains: [{ id: 'i1', town: 'Lamphun' }],
      raw: [{ id: 'i1', name: 'Lamphun' }],
      words: { title: 'Mo', city: 'Chiang Mai', own: 'mine' },
    });
    expect(finished(page, undefined, {})).toEqual({});
  });
});

describe('a file an element hands out', () => {
  it('gets a harmless name, or none', () => {
    expect(nameFor('songs/../\u202Eset list.pdf')).toBe('songs .. set list.pdf');
    expect(nameFor('..hidden.png')).toBe('hidden.png');
    expect(nameFor('run-me.exe')).toBeNull();
    expect(nameFor('page.html')).toBeNull();
  });
});
