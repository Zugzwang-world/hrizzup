import { describe, expect, it } from 'vitest';
import { NAMED_COLOURS } from './colours.ts';
import { FONT_STACKS } from './fonts.ts';
import { colourOk, lengthOk, timeMilliseconds, tokenProblem } from './tokens.ts';
import type { TokenSpec } from './types.ts';

/** T12: each token type's grammar. */
describe('colourOk', () => {
  it.each([
    '#fff',
    '#FFF',
    '#ffff',
    '#ffffff',
    '#ffffffaa',
    '#A1b2C3',
    'rgb(1, 2, 3)',
    'rgb(1,2,3)',
    'rgba(1, 2, 3, 0.5)',
    'rgb(1 2 3)',
    'rgb(1 2 3 / 50%)',
    'rgb(1 2 3/.5)',
    'rgb(10%, 20%, 30%)',
    'RGB(1, 2, 3)',
    'hsl(120, 50%, 40%)',
    'hsl(120deg 50% 40%)',
    'hsla(120, 50%, 40%, 0.3)',
    'hsl(-30 50% 40% / 0.5)',
    'rebeccapurple',
    'RebeccaPurple',
    'transparent',
    'currentcolor',
    'CurrentColor',
    'grey',
    'gray',
  ])('accepts %s', (value) => {
    expect(colourOk(value)).toBe(true);
  });

  it.each([
    '',
    '#',
    '#ff',
    '#fffff',
    '#fffffff',
    '#fffffffff',
    '#ggg',
    'fff',
    'rgb(1, 2)',
    'rgb(1, 2, 3, 4, 5)',
    'rgb(1 2, 3)',
    'rgb(1, 2%, 3)',
    'rgb(1e2, 2, 3)',
    'rgb(+1, 2, 3)',
    'rgb(a, b, c)',
    'hsl(120, 50, 40)',
    'hsl(120rad, 50%, 40%)',
    'hsl(120, 50%)',
    'red blue',
    'redd',
    'var(--ik-x)',
    ' red',
    'red ',
    'currentColor()',
    'url(x)',
    'color-mix(in srgb, red, blue)',
    'inherit',
  ])('refuses %j', (value) => {
    expect(colourOk(value)).toBe(false);
  });

  it('knows the 148 names of CSS Color 4, and the two keywords that aren\u2019t among them', () => {
    expect(NAMED_COLOURS).toHaveLength(148);
    expect(new Set(NAMED_COLOURS).size).toBe(148);
    expect(NAMED_COLOURS).toContain('rebeccapurple');
    expect(NAMED_COLOURS).not.toContain('transparent');
    expect(NAMED_COLOURS).not.toContain('currentcolor');
    expect([...NAMED_COLOURS]).toEqual([...NAMED_COLOURS].sort());
  });
});

describe('lengthOk', () => {
  it.each([
    '0',
    '0px',
    '10px',
    '1.5em',
    '.5rem',
    '100%',
    '60vw',
    '100dvh',
    '5cqw',
    '3ch',
    '-2px',
    '10000px',
    'min(100%, 440px)',
    'min(60vw, 220px)',
    'max(1rem, 2vw)',
    'clamp(1rem, 2vw, 3rem)',
    'clamp(24px, 5vw, 36px)',
    'calc(100% - 10px)',
    'calc(1px + 2px)',
    'calc((1px + 2px) * 3)',
    'calc(2 * 1rem)',
    'calc(1rem * 2)',
    'calc(10px / 2)',
    'calc(100% - min(10px, 2vw))',
    'min(calc(1px + 2px), 3px)',
    'calc(-5px + 2px)',
    'calc(10px - -2px)',
    'min(10px)',
  ])('accepts %s', (value) => {
    expect(lengthOk(value)).toBe(true);
  });

  it.each([
    '',
    '10',
    '10 px',
    '10pt',
    '10cm',
    '10e3px',
    '10001px',
    '-10001px',
    ' 10px',
    '10px ',
    'auto',
    'inherit',
    'var(--ik-x)',
    '1px + 2px',
    '1px 2px',
    'calc(1px+2px)',
    'calc(1px +2px)',
    'calc(1px+ 2px)',
    'calc(1px -2px)',
    'calc(1px * 2px)',
    'calc(1px / 2px)',
    'calc(1px / 0)',
    'calc(2 / 1px)',
    'calc(1 + 2)',
    'calc(1px + 2)',
    'calc(1px, 2px)',
    'calc()',
    'calc(1px',
    'calc(1px))',
    '(1px)',
    'clamp(1px, 2px)',
    'clamp(1px, 2px, 3px, 4px)',
    'min()',
    'min(1px, 2)',
    'foo(1px)',
    'calc(1px) calc(2px)',
    '+5px',
    'calc(((((((((((((((((1px)))))))))))))))))',
  ])('refuses %j', (value) => {
    expect(lengthOk(value)).toBe(false);
  });

  it('refuses a negative literal when the token is non-negative', () => {
    expect(lengthOk('-2px', true)).toBe(false);
    expect(lengthOk('calc(10px - -2px)', true)).toBe(false);
    expect(lengthOk('calc(10px - 2px)', true)).toBe(true);
    expect(lengthOk('0', true)).toBe(true);
  });
});

describe('timeMilliseconds', () => {
  it.each([
    ['350ms', 350],
    ['0.35s', 350],
    ['1.2s', 1200],
    ['.5s', 500],
    ['2s', 2000],
    ['0s', 0],
    ['0.3512s', 351.2],
    ['1.1s', 1100],
    ['10000ms', 10000],
    ['0ms', 0],
    ['1.5ms', 1.5],
  ])('reads %s as %d milliseconds, exactly', (value, ms) => {
    expect(timeMilliseconds(value)).toBe(ms);
  });

  it.each(['', '1', 's', '1 s', '1S', '-1s', '1m', '1e3ms', '+1s', '1.s', 'calc(1s)'])(
    'refuses %j',
    (value) => {
      expect(timeMilliseconds(value)).toBeNull();
    },
  );
});

describe('tokenProblem', () => {
  const time: TokenSpec = { type: 'time', label: 't', default: '1s', minMs: 350, maxMs: 10_000 };
  const number: TokenSpec = { type: 'number', label: 'n', default: '1', min: 0, max: 5 };
  const whole: TokenSpec = {
    type: 'number',
    label: 'n',
    default: '1',
    min: 0,
    max: 5,
    integer: true,
  };

  it('holds a time to its bounds, in milliseconds, at both edges', () => {
    expect(tokenProblem(time, '350ms')).toBeNull();
    expect(tokenProblem(time, '0.35s')).toBeNull();
    expect(tokenProblem(time, '349ms')).toBe('out_of_range');
    expect(tokenProblem(time, '0.349s')).toBe('out_of_range');
    expect(tokenProblem(time, '10s')).toBeNull();
    expect(tokenProblem(time, '10.001s')).toBe('out_of_range');
    expect(tokenProblem(time, 'fast')).toBe('bad_value');
  });

  it('holds a number to its bounds, and to whole numbers when asked', () => {
    expect(tokenProblem(number, '0')).toBeNull();
    expect(tokenProblem(number, '5')).toBeNull();
    expect(tokenProblem(number, '2.5')).toBeNull();
    expect(tokenProblem(number, '5.1')).toBe('out_of_range');
    expect(tokenProblem(number, '-1')).toBe('out_of_range');
    expect(tokenProblem(number, '1e2')).toBe('bad_value');
    expect(tokenProblem(number, '2px')).toBe('bad_value');
    expect(tokenProblem(whole, '3')).toBeNull();
    expect(tokenProblem(whole, '2.5')).toBe('out_of_range');
  });

  it('takes a font only from the list, and the list holds the eight stacks', () => {
    expect(FONT_STACKS).toHaveLength(8);
    for (const stack of FONT_STACKS) {
      expect(tokenProblem({ type: 'font', label: 'f', default: stack }, stack)).toBeNull();
    }
    expect(tokenProblem({ type: 'font', label: 'f', default: '' }, 'Comic Sans MS')).toBe(
      'unknown_font',
    );
    expect(tokenProblem({ type: 'font', label: 'f', default: '' }, 'Georgia')).toBe('unknown_font');
  });

  it('takes a keyword from its options, and a choice by an option\u2019s name', () => {
    const keyword: TokenSpec = {
      type: 'keyword',
      label: 'k',
      default: 'solid',
      options: ['solid', 'dashed'],
    };
    const choice: TokenSpec = {
      type: 'choice',
      label: 'c',
      default: 'one',
      options: [{ name: 'one', label: 'One', value: '"\\2665"' }],
    };
    expect(tokenProblem(keyword, 'dashed')).toBeNull();
    expect(tokenProblem(keyword, 'dotted')).toBe('unknown_keyword');
    expect(tokenProblem(choice, 'one')).toBeNull();
    expect(tokenProblem(choice, '"\\2665"')).toBe('unknown_choice');
    expect(tokenProblem(choice, 'two')).toBe('unknown_choice');
  });

  it('refuses var() in every type, in version 1', () => {
    for (const spec of [
      { type: 'colour', label: 'c', default: '#fff' },
      { type: 'length', label: 'l', default: '1px' },
      { type: 'font', label: 'f', default: '' },
    ] satisfies TokenSpec[]) {
      expect(tokenProblem(spec, 'var(--ik-x)')).not.toBeNull();
    }
  });
});
