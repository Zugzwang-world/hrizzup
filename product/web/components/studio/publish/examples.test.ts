import type { Json, Page, Thing } from '@hrizzup/page';
import { describe, expect, it, vi } from 'vitest';

const fields = {
  words: { kind: 'group', fields: { title: { kind: 'text', max: 20 } } },
  trains: {
    kind: 'list',
    max: 5,
    of: { kind: 'group', fields: { to: { kind: 'text', max: 20 } } },
  },
};
const theirs = {
  words: { title: 'DEPARTURES' },
  trains: [
    { id: 'a', to: 'The sea' },
    { id: 'b', to: 'Home' },
  ],
};
const record = {
  name: 'The board',
  fill: fields,
  look: {},
  starts: [],
  front: { file: 'index.html' },
};
vi.mock('@hrizzup/shelf/load', () => ({ load: async () => record }));
vi.stubGlobal('fetch', async () => ({
  ok: true,
  text: async () =>
    `<script type="application/json" id="theirs">${JSON.stringify(theirs)}</script>`,
}));

const { findExamples } = await import('./examples.ts');

const pageWith = (fill: Json, hidden = false) =>
  ({
    things: [{ id: 't_board001', is: 'small/board', ver: 1, fill, look: {}, hidden }],
  }) as unknown as Page;

describe('what a page still has of an element’s example', () => {
  it('names the lines nobody has changed, and takes only those out', async () => {
    const trains = [
      { id: 'a', to: 'My aunt' },
      { id: 'b', to: 'Home' },
    ];
    const [found, ...more] = await findExamples(pageWith({ trains }));
    expect(more).toEqual([]);
    expect(found?.says).toBe('“The board” still has a line that is only an example.');
    expect(found?.act?.ops).toEqual([{ do: 'drop', in: 'things/t_board001/fill/trains', id: 'b' }]);
  });

  it('says nothing of a list that isn’t there, that is all one’s own, or that is hidden', async () => {
    expect(await findExamples(pageWith({}))).toEqual([]);
    expect(await findExamples(pageWith({ trains: [{ id: 'i_1', to: 'Home' }] }))).toEqual([]);
    expect(await findExamples(pageWith({ trains: theirs.trains }, true))).toEqual([]);
    const own = { things: [{ id: 't_1', is: 'own/words', ver: 1, fill: {}, look: {} } as Thing] };
    expect(await findExamples(own as unknown as Page)).toEqual([]);
  });
});
