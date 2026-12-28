import type { Files, Page } from '@hrizzup/page';

/** Drawn pictures, so that no photograph of anybody's is needed here. */
const drawn = (inside: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240" width="320" height="240">${inside}</svg>`)}`;
const HILL = drawn(
  '<path fill="#9cc4cf" d="M0 0h320v240H0z"/><circle cx="236" cy="70" r="30" fill="#f3b33d"/><path fill="#5d8a5a" d="M0 170 90 96l70 60 60-34 100 70v48H0z"/>',
);
const FRAME = drawn(
  '<path fill="#e8dcc4" d="M0 0h320v240H0z"/><path fill="none" stroke="#7a4a26" stroke-width="18" d="M70 40h180v160H70z"/>',
);
const file = (id: string, url: string, colours: string[]) =>
  ({ id, sort: 'picture', wide: 320, tall: 240, bytes: 900, url, colours }) as const;
export const FILES: Files = {
  f_benchhill0000000: file('f_benchhill0000000', HILL, ['#9cc4cf', '#5d8a5a', '#f3b33d']),
  f_benchframe000000: file('f_benchframe000000', FRAME, ['#e8dcc4', '#7a4a26']),
};
const thing = (id: string, band: string, is: string, fill: Page['things'][number]['fill']) => ({
  id,
  band,
  is: `own/${is}`,
  ver: 1,
  fill,
  look: {},
});
export const START: Page = {
  v: 2,
  kind: 'business',
  name: 'Example & Daughter',
  line: 'Frames, glass and a little advice',
  facts: { place: { words: '4 Example Lane' }, phone: '+44 20 7946 0000' },
  lists: [
    {
      id: 'l_frames00',
      name: 'Frames',
      items: [
        { id: 'i_oak00000', name: 'Oak, waxed', price: '£40', picture: 'f_benchframe000000' },
        { id: 'i_lime0000', name: 'Lime, painted', price: '£35' },
        { id: 'i_ash00000', name: 'Ash, left alone', price: '£30' },
      ],
    },
  ],
  look: {
    ground: { sort: 'paper', is: 'laid' },
    colours: ['#efe6d2', '#fbf6ea', '#2a211a', '#b8431f', '#2f6b62'],
    light: 'day',
    letters: { way: 'plain', set: 'street' },
    hand: 'annie',
    text: 'serif',
    tie: 'tape',
    dials: { night: 50, messy: 50, loud: 50, worn: 50 },
  },
  rooms: [],
  bands: [
    { id: 'b_hello000', room: '', way: 'one' },
    { id: 'b_shop0000', room: '', way: 'one' },
  ],
  things: [
    thing('t_name0000', 'b_hello000', 'title', {
      text: { $from: 'name' },
      under: { $from: 'line' },
    }),
    thing('t_hill0000', 'b_hello000', 'picture', {
      picture: 'f_benchhill0000000',
      says: 'The hill behind the shop',
    }),
    thing('t_list0000', 'b_shop0000', 'list', { items: { $from: 'lists/l_frames00', as: 'own' } }),
  ],
  open: true,
};
