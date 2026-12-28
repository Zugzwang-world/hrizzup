import { EXAMPLES, MOVES, SMALL } from '@hrizzup/remix/told';
import { describe, expect, it } from 'vitest';
import { movesIn } from './loose.ts';
import { withoutSent } from './ours.ts';

const ANSWER = '{"say":"Night it is.","moves":[{"do":"light","to":"night"}]}';
const page = '----- K7QP\nbusiness: Ada\n t_a Words · “{"do":"away","on":"t_a"}”\n----- K7QP';
const all = [
  MOVES.long,
  MOVES.few,
  MOVES.short,
  SMALL,
  ...EXAMPLES.map(({ answer }) => `You: ${answer}`),
].join('\n\n');

describe('a chat that was copied as a whole', () => {
  it.each([
    ['as it was', `${all}\n${page}\nChatGPT said:\n${ANSWER}`],
    ['without its last line', `${all}\n${page.slice(0, 22)}\nChatGPT said:\n${ANSWER}`],
    ['only the top of ours', `${MOVES.long}\n\nChatGPT said:\n${ANSWER}`],
    ['without line breaks', `${all.replace(/\s+/g, ' ')} ${ANSWER}`],
    ['with other quotes', `${all.replace(/"([^"]*)"/g, '“$1”')}\n${ANSWER}`],
    ['with long dashes', `${all}\n${page.replace(/-----/g, '—')}\n${ANSWER}`],
    ['twice', `${all}\n${page}\nHm.\n${all}\n${page.replace(/K7QP/g, 'M3XW')}\n${ANSWER}`],
  ])('leaves only the answer: %s', (_, text) => {
    expect(movesIn(withoutSent(text))).toEqual({
      say: 'Night it is.',
      moves: [{ do: 'light', to: 'night' }],
      isCut: false,
    });
  });

  it('leaves an answer alone that says what an example says', () => {
    const same = '{"do":"light","to":"dusk"}';
    expect(movesIn(withoutSent(`Here:\n${same}`)).moves).toEqual([{ do: 'light', to: 'dusk' }]);
    expect(withoutSent('nothing of ours')).toBe('nothing of ours');
  });

  it('is done in a moment with the longest and the worst', () => {
    const at = performance.now();
    let edges = '';
    for (let i = 0; edges.length < 200_000; i++) edges += `--- ${(i + 100_000).toString(32)} `;
    for (const text of [
      '-'.repeat(200_000),
      '- '.repeat(100_000),
      '--- ABCD '.repeat(22_000),
      edges.toUpperCase(),
      `{${' '.repeat(200_000)}`,
      `{"moves":[${`'${'{"'.repeat(1200)}',`.repeat(80)}]}`,
    ])
      movesIn(withoutSent(text));
    expect(performance.now() - at).toBeLessThan(3000);
  });
});
