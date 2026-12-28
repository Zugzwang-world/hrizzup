import { apply, filesOf, type Page } from '@hrizzup/page';
import { describe, expect, it } from 'vitest';
import { takeOut } from './without.ts';

const [here, gone] = ['f_here000000000000', 'f_gone000000000000'];
const page = {
  id: 'p_1',
  kind: 'person',
  name: 'Ines',
  line: '',
  facts: {},
  lists: [
    {
      id: 'l_1',
      name: 'What I sell',
      items: [
        { id: 'i_1', name: 'A lamp', price: '20', picture: gone },
        { id: 'i_2', name: 'A chair', picture: here },
      ],
    },
  ],
  rooms: [],
  look: {
    ground: { sort: 'photo', file: gone },
    colours: ['#ffffff', '#ffffff', '#000000', '#ff0000', '#0000ff'],
    text: 'grotesk',
  },
  bands: [
    { id: 'b_1', room: '', way: 'one', ground: { sort: 'photo', file: gone } },
    { id: 'b_2', room: '', way: 'one', ground: { sort: 'photo', file: here } },
  ],
  things: [
    { id: 't_1', band: 'b_1', is: 'own/picture', ver: 1, fill: { picture: gone, says: 'The sea' } },
    { id: 't_2', band: 'b_1', is: 'own/picture', ver: 1, fill: { picture: here } },
    {
      id: 't_3',
      band: 'b_2',
      is: 'own/pictures',
      ver: 1,
      fill: {
        pictures: [
          { id: 'x_1', picture: gone, says: 'One' },
          { id: 'x_2', picture: here },
        ],
      },
    },
  ],
  open: {},
} as unknown as Page;

describe('publishing without a photo that never arrived', () => {
  const { ops } = takeOut(page, [gone]);
  const after = apply(page, ops).page;

  it('takes it out everywhere and leaves the others', () => {
    expect(filesOf(after)).toEqual([here]);
    expect(after.things.map((one) => one.id)).toEqual(['t_1', 't_2', 't_3']);
    expect(after.things[0]?.fill).toEqual({ says: 'The sea' });
    expect(after.things[2]?.fill).toEqual({ pictures: [{ id: 'x_2', picture: here }] });
  });

  it('keeps what has a name of its own', () => {
    expect(after.lists[0]?.items).toEqual([
      { id: 'i_1', name: 'A lamp', price: '20' },
      { id: 'i_2', name: 'A chair', picture: here },
    ]);
  });

  it('a part that stood on it stands on the page’s own ground', () => {
    expect(after.bands[0]).not.toHaveProperty('ground');
    expect(after.bands[1]?.ground).toEqual({ sort: 'photo', file: here });
    expect(after.look.ground).toEqual({ sort: 'plain' });
  });

  it('touches nothing else', () => {
    expect(ops.map((op) => ('at' in op ? op.at : ''))).toEqual([
      'bands/b_1/ground',
      'things/t_1/fill',
      'things/t_3/fill',
      'lists/l_1/items',
      'look/ground',
    ]);
  });
});
