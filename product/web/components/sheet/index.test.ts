import { clean, emptyPage, type Page } from '@hrizzup/page';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Sheet } from './index.tsx';

const page: Page = clean({
  ...emptyPage('person', 'Mali'),
  bands: [
    { id: 'b_one', room: '', way: 'one' },
    { id: 'b_two', room: '', way: 'one', hidden: true },
  ],
  things: [
    {
      id: 't_aaaaaaaa',
      band: 'b_one',
      is: 'own/title',
      ver: 1,
      fill: { words: '<b>Hi</b>' },
      look: {},
    },
    {
      id: 't_bbbbbbbb',
      band: 'b_one',
      is: 'own/picture',
      ver: 1,
      fill: { picture: 'f_aaaaaaaaaaaaaaaa' },
      look: {},
    },
    {
      id: 't_cccccccc',
      band: 'b_two',
      is: 'own/words',
      ver: 1,
      fill: { words: 'secret' },
      look: {},
    },
  ],
});
const files = {
  f_aaaaaaaaaaaaaaaa: {
    id: 'f_aaaaaaaaaaaaaaaa',
    sort: 'picture' as const,
    wide: 10,
    tall: 20,
    bytes: 1,
    url: '/files/f_aaaaaaaaaaaaaaaa/2000',
  },
};

describe('Sheet', () => {
  it('draws words as words, pictures with their size, and nothing hidden', () => {
    const html = renderToStaticMarkup(createElement(Sheet, { page, files }));
    expect(html).toContain('&lt;b&gt;Hi&lt;/b&gt;');
    expect(html).toContain('width="10"');
    expect(html).not.toContain('secret');
    expect(renderToStaticMarkup(createElement(Sheet, { page, files, mode: 'edit' }))).toContain(
      'secret',
    );
  });
});
