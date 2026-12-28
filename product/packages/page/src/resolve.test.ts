import { describe, expect, it } from 'vitest';
import { clean } from './apply.ts';
import { emptyPage } from './empty.ts';
import type { ElementRecord, Recipe } from './record.ts';
import { resolve } from './resolve.ts';
import { shown } from './shown.ts';
import type { Json, Page, Thing } from './types.ts';

const board: Recipe = { as: 'board', to: 'trains', takes: 'list', map: { town: 'name' } };
const element = (recipes?: Recipe[]): ElementRecord => ({
  key: 'small/departures',
  version: 1,
  name: 'Departures',
  says: 'A board',
  fill: {},
  look: {},
  starts: [],
  about: [],
  ...(recipes ? { recipes } : {}),
});
const text = { kind: 'text', max: 80 } as const;
const thing = (fill: Json): Thing => ({
  id: 't_1',
  band: 'b_1',
  is: 'small/departures',
  ver: 1,
  fill,
  look: {},
});
const page: Page = clean({
  ...emptyPage('person', 'Mo'),
  line: 'I mend clocks',
  facts: { place: { words: 'Back lane', city: 'Chiang Mai' } },
  lists: [{ id: 'l_1', name: 'Trips', items: [{ id: 'i1', name: 'Lamphun', price: '€3' }] }],
  bands: [{ id: 'b_1', room: '', way: 'one' }],
});
const trains = { $from: 'lists/l_1', as: 'board' };

describe('what an element is given', () => {
  it('has every "from my page" filled in', () => {
    const fill = {
      trains,
      raw: { $from: 'lists/l_1' },
      words: { title: { $from: 'name' }, city: { $from: 'facts/place/city' }, own: 'mine' },
      gone: { $from: 'lists/l_9' },
      nothing: { $from: 'facts/none/deeper' },
    };
    expect(resolve(page, thing(fill), element([board]))).toEqual({
      trains: [{ id: 'i1', town: 'Lamphun' }],
      raw: [{ id: 'i1', name: 'Lamphun', price: '€3' }],
      words: { title: 'Mo', city: 'Chiang Mai', own: 'mine' },
    });
    expect(resolve(page, thing({}), element())).toEqual({});
  });

  it('is nothing for a recipe its element doesn’t know, never the person’s items as they are', () => {
    const fill = { trains: { ...trains, as: 'old-name' }, title: 'Trips' };
    expect(resolve(page, thing(fill), element([board]))).toEqual({ title: 'Trips' });
    // our own things have no recipes: they read the items themselves
    expect(resolve(page, thing(fill), element())).toMatchObject({ trains: [{ price: '€3' }] });
  });
});

describe('what makes way for a list', () => {
  const makesWay: Recipe = { ...board, also: { spike: [], words: { tag: '', title: 'Trains' } } };
  const poured = [{ id: 'i1', town: 'Lamphun' }];

  it('goes wherever a pointer names the recipe, and what the person wrote stays', () => {
    const record = element([makesWay]);
    expect(resolve(page, thing({ trains }), record)).toEqual({
      trains: poured,
      spike: [],
      words: { tag: '', title: 'Trains' },
    });
    const own = { trains, spike: ['my note'], words: { title: { $from: 'name' } } };
    expect(resolve(page, thing(own), record)).toEqual({
      trains: poured,
      spike: ['my note'],
      words: { tag: '', title: 'Mo' },
    });
  });

  it('stays when nothing was poured', () => {
    const gone = { trains: { ...trains, $from: 'lists/l_9' } };
    expect(resolve(page, thing(gone), element([makesWay]))).toEqual({});
    expect(resolve(page, thing({ trains: [] }), element([makesWay]))).toEqual({ trains: [] });
  });

  it('is gone from what a visitor gets too, where the list is poured already', () => {
    const words = { kind: 'group', fields: { tag: text, title: text } } as const;
    const list = { kind: 'list', max: 9, of: { kind: 'group', fields: { town: text } } } as const;
    const fill = { trains: list, spike: list, words };
    const shelf = { get: () => ({ ...element([makesWay]), fill }) };
    const whole = { ...page, things: [thing({ trains })] };
    const [one] = shown(whole, { show: [], hide: [], news: 'show' }, shelf).things;
    expect(one?.fill).toEqual({ trains: poured, spike: [], words: { tag: '', title: 'Trains' } });
  });

  it('never changes the shelf’s own record', () => {
    const record = element([makesWay]);
    const first = resolve(page, thing({ trains }), record) as { spike: Json[] };
    first.spike.push('scribble');
    expect(resolve(page, thing({ trains }), record)).toMatchObject({ spike: [] });
  });
});
