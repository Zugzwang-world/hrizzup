import { apply, emptyPage, type Json, type Op, type Page, type Thing } from '@hrizzup/page';
import { describe, expect, it } from 'vitest';
import { firstOf, grounded, isLineOf, isStillThere } from './first-words.ts';
import type { Fields } from './records.ts';
import { look } from './source.ts';

const text = (max: number) => ({ kind: 'text', ask: 'Which words?', max }) as const;
const fields: Fields = {
  words: {
    kind: 'group',
    fields: { title: text(12), last: text(20), loud: { kind: 'boolean' } },
  },
  trains: {
    kind: 'list',

    max: 3,
    of: {
      kind: 'group',

      fields: {
        to: text(20),
        at: { kind: 'number' },
        page: { kind: 'link' },
        picture: { kind: 'file', of: 'picture' },
      },
    },
  },
  lines: { kind: 'list', max: 5, of: text(20) },
};

const example = {
  words: { title: { say: 'DEPARTURES AND MORE', ask: 'What?' }, last: '', loud: true, more: 'x' },
  trains: [
    {
      to: { say: 'The harbour' },
      at: 7,
      page: { to: 'https://example.com' },
      picture: 'pic/a.webp',
    },
    { id: 'hill', to: 'The hill', page: { to: '#' }, picture: '../../secret.png' },
    { id: 'hill', to: 'Three' },
    { to: 'One too many' },
  ],
  lines: ['one', 'two\nand more'],
};
const file = (theirs: string) =>
  `<body><script type="application/json" id="theirs">${theirs}</script><main></main></body>`;

describe('the example an element carries', () => {
  const first = firstOf(file(JSON.stringify(example)), fields);

  it('names a line without a name the same way every time, so it is still known as an example tomorrow', () => {
    const again = firstOf(file(JSON.stringify(example)), fields);
    const [one] = again.trains as Json[];
    expect(isLineOf(first.trains, one as Json)).toBe(true);
    expect(again).toEqual(first);
  });

  it('is read as its fields would hold it, and nothing more', () => {
    expect(first.words).toEqual({ title: 'DEPARTURES A', loud: true });
    expect(first.lines).toEqual(['one', 'two and more']);
    expect(first.trains).toMatchObject([
      { to: 'The harbour', at: 7, page: 'https://example.com/', picture: 'pic/a.webp' },
      { to: 'The hill' },
      { to: 'Three' },
    ]);
    expect((first.trains as Json[])[1]).not.toHaveProperty('picture');
    expect((first.trains as Json[])[1]).not.toHaveProperty('page');
  });

  it('gives every line a name of its own', () => {
    const names = (first.trains as { id: string }[]).map((one) => one.id);
    expect(new Set(names).size).toBe(3);
    expect(names[1]).toBe('hill');
  });

  it('is nothing where an element has none, or one that can’t be read', () => {
    expect(firstOf('<body></body>', fields)).toEqual({});
    expect(firstOf(file('{'), fields)).toEqual({});
    expect(firstOf(file('[1]'), fields)).toEqual({});
  });
});

describe('the first change of an example', () => {
  const first = firstOf(file(JSON.stringify(example)), fields);
  const with_ = (fill: Thing['fill']): [Page, Thing] => {
    const empty = emptyPage('person', 'Somebody');
    const thing = {
      id: 't_aaaaaaaaaa',
      is: 'small/board',
      ver: 1,
      fill,
      look: {},
    } as unknown as Thing;
    return [{ ...empty, things: [thing] }, thing];
  };
  const changed = (fill: Thing['fill'], ops: Op[]) => {
    const [page, thing] = with_(fill);
    const done = apply(page, grounded(page, thing, first, ops));
    return done.page.things[0]?.fill as Json;
  };
  const at = (path: string) => `things/t_aaaaaaaaaa/fill/${path}`;
  const lines = first.trains as { id: string }[];

  it('makes the group a word stands in, and leaves the other words to the example', () => {
    const fill = changed({}, [{ do: 'set', at: at('words/title'), to: 'MINE' }]);
    expect(fill).toEqual({ words: { title: 'MINE' } });
  });

  it('takes the whole list along with one changed line', () => {
    const [one, two, three] = lines;
    const fill = changed({}, [{ do: 'set', at: at(`trains/${two?.id}/to`), to: 'My hill' }]);
    expect(look(fill, ['trains'])).toEqual([one, { ...two, to: 'My hill' }, three]);
  });

  it('takes it along when a line is moved, taken out or put in', () => {
    const [one, two, three] = lines as [{ id: string }, { id: string }, { id: string }];
    const list = at('trains');
    expect(look(changed({}, [{ do: 'drop', in: list, id: one.id }]), ['trains'])).toEqual([
      two,
      three,
    ]);
    expect(
      look(changed({}, [{ do: 'move', in: list, id: one.id, after: two.id }]), ['trains']),
    ).toEqual([two, one, three]);
    const more = { id: 'i_aaaaaaaaaa', to: 'New' };
    expect(
      look(changed({}, [{ do: 'add', in: list, one: more, after: three.id }]), ['trains']),
    ).toEqual([one, two, three, more]);
  });

  it('is one time only: what somebody wrote stays as it is', () => {
    const own = { words: { last: 'mine' }, trains: [{ id: 'i_bbbbbbbbbb', to: 'Home' }] };
    const [page, thing] = with_(own as Thing['fill']);
    const ops: Op[] = [
      { do: 'set', at: at('words/title'), to: 'A' },
      { do: 'set', at: at('trains/i_bbbbbbbbbb/to'), to: 'B' },
    ];
    expect(grounded(page, thing, first, ops)).toEqual(ops);
  });

  it('leaves everything that isn’t this thing’s own words alone', () => {
    const [page, thing] = with_({});
    const ops: Op[] = [
      { do: 'set', at: 'name', to: 'A' },
      { do: 'set', at: 'things/t_aaaaaaaaaa/look/colour', to: 'red' },
      { do: 'cut', at: at('last') },
    ];
    expect(grounded(page, thing, first, ops)).toEqual(ops);
  });
});

describe('what is still an example', () => {
  const first = firstOf(file(JSON.stringify(example)), fields);
  const [one, two] = first.trains as { id: string; to: string }[];

  it('is every word nobody has written, and nothing once all are', () => {
    expect(isStillThere(first, {})).toBe(true);
    expect(isStillThere(first, { ...first, words: { title: 'A', loud: true }, trains: [] })).toBe(
      false,
    );
    expect(isStillThere(first, { ...first, words: { title: 'A' }, trains: [] })).toBe(true);
    expect(isStillThere({}, {})).toBe(false);
  });

  it('is each line of a list by itself, in whatever order its parts come back', () => {
    const mine = { ...one, to: 'My harbour' };
    expect(isLineOf(first.trains, two as Json)).toBe(true);
    expect(isLineOf(first.trains, { to: two?.to as string, id: two?.id as string })).toBe(true);
    expect(isLineOf(first.trains, mine as Json)).toBe(false);
    expect(isStillThere(first.trains, [mine, two] as Json)).toBe(true);
    expect(isStillThere(first.trains, [mine] as Json)).toBe(false);
  });
});
