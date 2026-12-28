import { emptyPage, type Page } from '@hrizzup/page';
import { createElement } from 'react';
import { renderToReadableStream } from 'react-dom/server.edge';
import { expect, it } from 'vitest';
import { Sheet } from './index.tsx';

const page: Page = {
  ...emptyPage('person', 'Mali'),
  bands: [{ id: 'b_aaaaaaaa', room: '', way: 'one' }],
  things: [
    { id: 't_aaaaaaaa', band: 'b_aaaaaaaa', is: 'small/key-rack', ver: 1, fill: {}, look: {} },
    { id: 't_bbbbbbbb', band: 'b_aaaaaaaa', is: 'small/no-such-thing', ver: 1, fill: {}, look: {} },
  ],
};

/** Everything a visitor gets before any script runs. */
async function drawn(): Promise<string> {
  const stream = await renderToReadableStream(createElement(Sheet, { page, files: {} }));
  await stream.allReady;
  return new Response(stream).text();
}

it('gives an element its own shape and name on the server, and no frame', async () => {
  const html = await drawn();
  expect(html).toContain('data-is="small/key-rack"');
  expect(html).toMatch(/--narrow:0?\.\d+/);
  expect(html).not.toContain('<iframe');
});

it('goes on without an element that is gone', async () => {
  expect(await drawn()).not.toContain('no-such-thing"><div class');
});
