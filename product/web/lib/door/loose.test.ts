import { describe, expect, it } from 'vitest';
import { movesIn, readLoose } from './loose.ts';

const NIGHT = { do: 'light', to: 'night', says: 'Turned the light down' };
const LATE = { do: 'words', on: 't_a1', to: 'Open late' };
const M = `{"say":"Night it is.","moves":[${JSON.stringify(NIGHT)},${JSON.stringify(LATE)}]}`;
const TWO = [
  { do: 'light', to: 'night' },
  { do: 'away', on: 't_b' },
];
const both = { moves: [NIGHT, LATE], say: 'Night it is.', isCut: false };

describe('an answer of somebody’s AI', () => {
  it.each([
    ['clean', M],
    [
      'in a fence, with words around it',
      `Here you go!\n\`\`\`json\n${M}\n\`\`\`\nTell me if you like it.`,
    ],
    ['with curly quotes', M.replace(/"([^"]*)"/g, '“$1”')],
    ['with commas too many', M.replace(']}', ',],}').replace('"Night it is."', '"Night it is.",')],
    ['as a text of its own', JSON.stringify(M)],
    [
      'with our own example pasted back',
      `Answer with {"say":"…","moves":[ up to six moves ]}, or {"say":"The yard","moves":[{"do":"away","on":"t_yard_example"}]}\nChatGPT said: ${M}`,
    ],
  ])('is read %s', (_, text) => {
    expect(movesIn(text)).toEqual(both);
  });

  it.each([
    [
      'bare names, a comma missing, a comment',
      '{moves: [{do: "light", to: "night"} {do: "away", on: "t_b"}]} // done',
    ],
    [
      'comments',
      '{"moves":[ /* first */ {"do":"light","to":"night"}, // then\n {"do":"away","on":"t_b"}]}',
    ],
    ['only a list', 'Sure: [{"do":"light","to":"night"},{"do":"away","on":"t_b"}]'],
    [
      'one block for each',
      '1.\n```json\n{"do":"light","to":"night"}\n```\n2.\n```json\n{"do":"away","on":"t_b"}\n```',
    ],
    ['a text inside', `{"moves":${JSON.stringify(JSON.stringify(TWO))}}`],
  ])('%s', (_, text) => {
    expect(movesIn(text)).toEqual({ moves: TWO, isCut: false });
  });

  it('keeps quotes, apostrophes and lines inside a text', () => {
    const said = (text: string) => movesIn(text).moves[0]?.to;
    expect(
      said('{"moves":[{"do":"words","on":"t_a1","to":"He said "come in", and we did"}]}'),
    ).toBe('He said "come in", and we did');
    expect(
      said("{'moves': [{'do': 'words', 'on': 't_a1', 'to': 'It's late', 'says': None}]}"),
    ).toBe("It's late");
    expect(said('{"moves":[{"do":"words","on":"t_a1","to":"Line one\nLine two"}]}')).toBe(
      'Line one\nLine two',
    );
    expect(said('{"do":"words","on":"t_a1","to":"caf\\u00e9"}')).toBe('café');
  });

  it('leaves out what was cut off', () => {
    expect(movesIn(M.slice(0, -28))).toEqual({ moves: [NIGHT], say: 'Night it is.', isCut: true });
    expect(movesIn(M.slice(0, M.indexOf('Turned') + 4))).toEqual({
      moves: [],
      say: 'Night it is.',
      isCut: true,
    });
  });

  it('finds nothing where nothing is', () => {
    const none = { moves: [], isCut: false };
    expect(movesIn("I can't open your page.")).toEqual(none);
    expect(
      movesIn('I would start with a bigger photo [maybe the dog] and {then} the menu.'),
    ).toEqual(none);
    expect(movesIn('')).toEqual(none);
    expect(movesIn('{"say":"What do you sell?","moves":[]}')).toEqual({
      ...none,
      say: 'What do you sell?',
    });
    expect(movesIn('[here](https://x.y) {"do":"light","to":"night"}').moves).toEqual([
      { do: 'light', to: 'night' },
    ]);
  });

  it('is done in a moment with the longest and the worst', () => {
    const at = performance.now();
    for (const text of [
      '{"a":'.repeat(40_000),
      '['.repeat(200_000),
      '{"'.repeat(100_000),
      `{"moves":[${'"'.repeat(150_000)}`,
      '\\"'.repeat(100_000),
      '{a:'.repeat(60_000),
    ])
      movesIn(text);
    expect(performance.now() - at).toBeLessThan(3000);
  });

  it('never touches what objects have in common', () => {
    movesIn('{"moves":[{"do":"light","__proto__":{"evil":true}}]}');
    expect(({} as { evil?: boolean }).evil).toBeUndefined();
    expect(readLoose(' {"do":"light","to":"night"}')).toEqual({ do: 'light', to: 'night' });
    expect(readLoose('light')).toBeUndefined();
  });
});
