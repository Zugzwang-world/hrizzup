import type { Files, Page } from '@hrizzup/page';
import { describe, expect, it } from 'vitest';
import { bitsOf } from './bits.ts';

const files: Files = {
  f_one: { id: 'f_one', sort: 'picture', bytes: 1, url: '/a' },
  f_two: { id: 'f_two', sort: 'cut', bytes: 1, url: '/b' },
  f_say: { id: 'f_say', sort: 'sound', bytes: 1, url: '/c' },
  f_far: { id: 'f_far', sort: 'model', bytes: 1, url: '/d' },
};
const page = {
  name: 'Example & Daughter',
  line: '',
  facts: {
    place: { words: '4 Example Lane' },
    links: [{ id: 'k_1', to: 'https://example.com', says: 'More' }],
  },
  lists: [
    {
      id: 'l_1',
      name: 'Frames',
      items: [
        { id: 'i_1', name: 'Oak' },
        { id: 'i_2', name: 'Lime', picture: 'f_two' },
      ],
    },
  ],
  things: [{ id: 't_1', is: 'own/picture', fill: { picture: 'f_one', says: 'The hill' } }],
} as unknown as Page;

describe('what somebody can take in their hand', () => {
  const all = bitsOf(page, files);
  const group = (id: string) => all.find((one) => one.id === id)?.all ?? [];

  it('is only what is there', () => {
    expect(group('you').map((one) => one.what)).toEqual(['name', 'facts/links', 'facts/place']);
    expect(bitsOf({ ...page, lists: [] }, {}).map((one) => one.id)).not.toContain('lists');
    expect(group('files').map((one) => one.what)).toEqual(['f_one', 'f_two', 'f_say']);
  });

  it('is called what its owner calls it', () => {
    expect(group('lists')[0]).toMatchObject({ label: 'Frames', says: 'Oak, Lime' });
    expect(group('files').map((one) => one.label)).toEqual(['The hill', 'Lime', 'A recording']);
  });
});
