import { apply, type Page, pageSchema } from '@hrizzup/page';
import { MOVES } from '@hrizzup/remix/told';
import { shelf } from '@hrizzup/shelf/all';
import { expect, it, vi } from 'vitest';
import { bakery } from './testing.ts';
import { work } from './work.ts';

/** An AI that sends rubbish: our own examples with their parts exchanged for whatever comes to hand, the same ones each time. */
const EXAMPLES = MOVES.long
  .split('\n')
  .filter((line) => line.startsWith('{'))
  .map((line) => JSON.parse(line) as { [name: string]: unknown });
const RUBBISH: readonly unknown[] = [
  ...['', ' ', null, true, 0, -1, 1e308, 1.5, [], {}, [[]], [null], 'it', 'page', 'last', '100%'],
  ...['javascript:alert(1)', 'data:text/html,<script>', '"><img src=x onerror=alert(1)>'],
  ...['__proto__', 'constructor', JSON.parse('{"__proto__": {"a": 1}}'), 'url(javascript:1)'],
  ...[
    '\u0000',
    '\u202eevil',
    '\ud83d',
    'half of \ude00 one',
    '👩‍👩‍👧‍👦'.repeat(50),
    'x'.repeat(5000),
  ],
  ...['above it', 'in b_list0000', 'bigger, bigger, bigger', 't_nothere0', 'f_nothere0', 'i_wheat'],
  ...['{"$from":"lists/l_breads00","as":"own"}', { $from: 'facts/phone' }, { $from: '__proto__' }],
  ...[Array(200).fill({ name: 'x' }), [{ name: 'x', link: 'javascript:1' }], 'Mon-Sun 25:00-99:99'],
  ...[[{ field: '__proto__/x', to: 'hi' }], [{ field: 'size', to: 'enormous' }], '[1,2,3]'],
];
const NAMES = [...new Set(EXAMPLES.flatMap((one) => Object.keys(one))), 'fill', 'ground', 'keep'];

/** The same numbers for the same seed. */
function dice(seed: number) {
  let at = seed;
  const next = () => {
    at = (at * 1664525 + 1013904223) % 4294967296;
    return at / 4294967296;
  };
  return { next, one: <T>(all: readonly T[]): T => all[Math.floor(next() * all.length)] as T };
}
const idsOf = ({ things, bands, lists, rooms }: Page) =>
  [things, bands, lists, rooms].flatMap((all) => all.map((one) => one.id));
/** Every link on the page, wherever it stands. */
const linksIn = (value: unknown, name = ''): string[] =>
  typeof value === 'string'
    ? /^(?:to|link|href|src|url|opens|song)$/.test(name)
      ? [value]
      : []
    : typeof value === 'object' && value !== null
      ? Object.entries(value).flatMap(([key, one]) => linksIn(one, key))
      : [];

it.each([[1], [2], [3], [4]])(
  'stays a whole page that can be taken back, whatever an AI sends (%s)',
  (seed) => {
    const trouble = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { next, one } = dice(seed);
    const count = { done: 0, not: 0 };
    for (let round = 0; round < 25; round++) {
      let page = bakery();
      for (let n = 0; n < 30; n++) {
        const ids = idsOf(page);
        const text = JSON.stringify(one(EXAMPLES)).replace(
          /\b([tbl]_)\w*_example/g,
          (_, kind: string) => one(ids.filter((id) => id.startsWith(kind)).concat('it')),
        );
        const move = JSON.parse(text) as { [name: string]: unknown };
        for (let left = Math.floor(next() * 4); left > 0; left--) {
          move[one(NAMES)] = next() < 0.3 ? one(ids) : one(RUBBISH);
        }
        const { done, page: after } = work(page, shelf, [move], { files: [], seed: `${n}` });
        const said = JSON.stringify(move).slice(0, 600);
        expect(done, said).toHaveLength(1);
        const [made] = done;
        if (!made?.ok) {
          count.not++;
          expect(made?.says, said).toMatch(/\S/);
          expect(after, said).toEqual(page);
          continue;
        }
        count.done++;
        expect(pageSchema.safeParse(after).error?.issues, said).toBeUndefined();
        for (const link of linksIn(after))
          expect(link, said).not.toMatch(/^\s*(?:javascript|data):/i);
        const again = apply(page, made.ops);
        expect(again.page, said).toEqual(after);
        expect(apply(again.page, again.back).page, said).toEqual(page);
        page = after;
      }
    }
    // Nothing tripped us up, and not everything was refused.
    expect(trouble).not.toHaveBeenCalled();
    expect(count.done).toBeGreaterThan(100);
    expect(count.not).toBeGreaterThan(100);
  },
  30_000,
);
