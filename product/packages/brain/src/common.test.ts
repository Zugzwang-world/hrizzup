import { expect, it } from 'vitest';
import { SHELF } from './fixtures/shelf.ts';
import { PATTERNS } from './knowledge/patterns.ts';
import { PANEL } from './panel/panel.ts';
import { see } from './see.ts';
import { bindings } from './suggest.ts';

it('knows of every move how often it could be made', async () => {
  const pages = PANEL.map(({ page, today }) => see(page, SHELF, today));
  const digits = PATTERNS.map((pattern) => {
    const on = pages.filter((seen) => bindings(pattern, seen, 1).length > 0).length;
    return Math.round((9 * on) / pages.length);
  });
  const rows = (digits.join('').match(/.{1,80}/g) ?? []).map((row) => `  ${row}`);
  await expect(
    `/**
 * How many of the invented pages each move fits, a digit a move, in the book's order. Written by
 * common.test.ts: after a change to the book run \`pnpm exec vitest run src/common.test.ts -u\` here.
 */
export const COMMON = \`
${rows.join('\n')}
\`.replace(/\\s/g, '');
`,
  ).toMatchFileSnapshot('./knowledge/common.ts');
});
