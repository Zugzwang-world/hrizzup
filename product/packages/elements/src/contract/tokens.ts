import { NAMED_COLOURS } from './colours.ts';
import { FONT_STACKS } from './fonts.ts';
import type { ProblemCode, TokenSpec } from './types.ts';

/**
 * Each token type's grammar, for the write path (design, section 8.3). A value that fails answers the code
 * that says why; one that passes answers `null`. The envelope has already held it to `cssValueOk`, so none of
 * these admits more than the database does; each admits far less. `var(...)` is refused in version 1.
 */

// ---------------------------------------------------------------------------------------------
// Colours
// ---------------------------------------------------------------------------------------------

const NUM = String.raw`-?(?:\d+(?:\.\d+)?|\.\d+)`;
const PCT = `${NUM}%`;
const ALPHA = `(?:${NUM}|${PCT})`;
const HUE = `${NUM}(?:deg)?`;
const SEP = String.raw`\s*,\s*`;
const SLASH = String.raw`\s*/\s*`;
const COLOUR_PATTERNS: readonly RegExp[] = [
  /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i,
  // rgb() and rgba(), with commas or with spaces, three numbers or three percentages
  new RegExp(String.raw`^rgba?\(\s*${NUM}${SEP}${NUM}${SEP}${NUM}(?:${SEP}${ALPHA})?\s*\)$`, 'i'),
  new RegExp(String.raw`^rgba?\(\s*${PCT}${SEP}${PCT}${SEP}${PCT}(?:${SEP}${ALPHA})?\s*\)$`, 'i'),
  new RegExp(String.raw`^rgba?\(\s*${NUM}\s+${NUM}\s+${NUM}(?:${SLASH}${ALPHA})?\s*\)$`, 'i'),
  new RegExp(String.raw`^rgba?\(\s*${PCT}\s+${PCT}\s+${PCT}(?:${SLASH}${ALPHA})?\s*\)$`, 'i'),
  // hsl() and hsla(): a hue (degrees optional), then two percentages
  new RegExp(String.raw`^hsla?\(\s*${HUE}${SEP}${PCT}${SEP}${PCT}(?:${SEP}${ALPHA})?\s*\)$`, 'i'),
  new RegExp(String.raw`^hsla?\(\s*${HUE}\s+${PCT}\s+${PCT}(?:${SLASH}${ALPHA})?\s*\)$`, 'i'),
];
const COLOUR_WORDS = new Set([...NAMED_COLOURS, 'transparent', 'currentcolor']);

/** A colour: hex of 3, 4, 6 or 8 digits, rgb(), rgba(), hsl() or hsla() of plain numbers, a name, `transparent` or `currentcolor`. */
export function colourOk(value: string): boolean {
  if (COLOUR_WORDS.has(value.toLowerCase())) return true;
  return COLOUR_PATTERNS.some((pattern) => pattern.test(value));
}

// ---------------------------------------------------------------------------------------------
// Lengths
// ---------------------------------------------------------------------------------------------

const LENGTH_UNITS = new Set([
  'px',
  'em',
  'rem',
  '%',
  'vw',
  'vh',
  'vmin',
  'vmax',
  'svw',
  'svh',
  'lvw',
  'lvh',
  'dvw',
  'dvh',
  'ch',
  'ex',
  'lh',
  'cqw',
  'cqh',
  'cqi',
  'cqb',
  'cqmin',
  'cqmax',
]);
const MAX_LITERAL = 10_000;
const MAX_NESTING = 16;
const FUNCTIONS = new Set(['min', 'max', 'clamp', 'calc']);

type LengthToken =
  | {
      readonly t: 'literal';
      readonly value: number;
      readonly unit: string;
      readonly negative: boolean;
    }
  | { readonly t: 'plus' | 'minus' | 'times' | 'divide' | 'open' | 'close' | 'comma' }
  | { readonly t: 'fn'; readonly name: string };

function tokeniseLength(text: string): LengthToken[] | null {
  const tokens: LengthToken[] = [];
  let i = 0;
  while (i < text.length) {
    const c = text.charAt(i);
    if (c === ' ') {
      i++;
    } else if (c === '(') {
      tokens.push({ t: 'open' });
      i++;
    } else if (c === ')') {
      tokens.push({ t: 'close' });
      i++;
    } else if (c === ',') {
      tokens.push({ t: 'comma' });
      i++;
    } else if (c === '*') {
      tokens.push({ t: 'times' });
      i++;
    } else if (c === '/') {
      tokens.push({ t: 'divide' });
      i++;
    } else if ((c === '+' || c === '-') && text.charAt(i + 1) === ' ') {
      // An operator sits between spaces: `1px - 2px`, never `1px -2px` or `1px- 2px`.
      if (i === 0 || text.charAt(i - 1) !== ' ') return null;
      tokens.push({ t: c === '+' ? 'plus' : 'minus' });
      i++;
    } else {
      const match = /^(-?)(\d+(?:\.\d+)?|\.\d+)([a-z%]*)/.exec(text.slice(i));
      if (match) {
        const [whole, sign = '', digits = '', unit = ''] = match;
        if (unit !== '' && !LENGTH_UNITS.has(unit)) return null;
        tokens.push({ t: 'literal', value: Number(digits), unit, negative: sign === '-' });
        i += whole.length;
        continue;
      }
      const word = /^[a-z]+\(/.exec(text.slice(i));
      if (!word) return null;
      const name = word[0].slice(0, -1);
      if (!FUNCTIONS.has(name)) return null;
      tokens.push({ t: 'fn', name });
      i += word[0].length;
    }
  }
  return tokens;
}

type Kind = 'length' | 'number';

/** Reads one length value from its tokens; `null` when it isn't one. */
function parseLength(tokens: readonly LengthToken[], nonNegative: boolean): boolean {
  let at = 0;
  const peek = (): LengthToken | undefined => tokens[at];
  const take = (): LengthToken | undefined => tokens[at++];

  const factor = (depth: number, inFunction: boolean): Kind | null => {
    if (depth > MAX_NESTING) return null;
    const token = take();
    if (!token) return null;
    if (token.t === 'literal') {
      if (token.value > MAX_LITERAL) return null;
      if (token.negative && nonNegative) return null;
      return token.unit === '' ? 'number' : 'length';
    }
    if (token.t === 'open') {
      if (!inFunction) return null;
      const inner = sum(depth + 1, true);
      return take()?.t === 'close' ? inner : null;
    }
    if (token.t !== 'fn') return null;
    const arguments_: Kind[] = [];
    for (;;) {
      const kind = sum(depth + 1, true);
      if (kind === null) return null;
      arguments_.push(kind);
      const next = take();
      if (next?.t === 'comma') continue;
      if (next?.t === 'close') break;
      return null;
    }
    if (token.name === 'calc' && arguments_.length !== 1) return null;
    if (token.name === 'clamp' && arguments_.length !== 3) return null;
    const first = arguments_[0];
    if (first === undefined || arguments_.some((kind) => kind !== first)) return null;
    return first;
  };

  const product = (depth: number, inFunction: boolean): Kind | null => {
    let left = factor(depth, inFunction);
    while (left !== null) {
      const next = peek();
      if (next?.t !== 'times' && next?.t !== 'divide') return left;
      take();
      const divides = next.t === 'divide';
      const divisor = tokens[at];
      const byZero = divides && divisor?.t === 'literal' && divisor.value === 0;
      const right = factor(depth, inFunction);
      if (right === null || byZero) return null;
      if (divides) {
        if (right !== 'number') return null;
      } else if (left === 'length' && right === 'length') {
        return null;
      } else if (right === 'length') {
        left = 'length';
      }
    }
    return null;
  };

  const sum = (depth: number, inFunction: boolean): Kind | null => {
    const left = product(depth, inFunction);
    while (left !== null) {
      const next = peek();
      if (next?.t !== 'plus' && next?.t !== 'minus') return left;
      take();
      if (product(depth, inFunction) !== left) return null;
    }
    return null;
  };

  // The whole value is one length literal or one function, never a bare sum: `1px + 2px` isn't a CSS length.
  return factor(0, false) === 'length' && at === tokens.length;
}

/** A length: `0`, a number with a unit, or `min()`, `max()`, `clamp()` or `calc()` over those, nested. */
export function lengthOk(value: string, nonNegative = false): boolean {
  if (value === '0') return true;
  if (value !== value.trim() || value === '') return false;
  const tokens = tokeniseLength(value);
  return tokens !== null && parseLength(tokens, nonNegative);
}

// ---------------------------------------------------------------------------------------------
// Times and numbers
// ---------------------------------------------------------------------------------------------

/** A duration in milliseconds, worked out on the digits so `0.35s` is exactly 350. `null` when it isn't one. */
export function timeMilliseconds(value: string): number | null {
  const match = /^(\d+)(?:\.(\d+))?(s|ms)$|^\.(\d+)(s|ms)$/.exec(value);
  if (!match) return null;
  const whole = match[1] ?? '0';
  const fraction = match[2] ?? match[4] ?? '';
  const unit = match[3] ?? match[5];
  if (unit === 'ms') return Number(fraction === '' ? whole : `${whole}.${fraction}`);
  const padded = fraction.padEnd(3, '0');
  return Number(`${whole}${padded.slice(0, 3)}.${padded.slice(3) || '0'}`);
}

const PLAIN_NUMBER = /^-?(?:\d+(?:\.\d+)?|\.\d+)$/;

// ---------------------------------------------------------------------------------------------
// One value against its token's type
// ---------------------------------------------------------------------------------------------

/** `null` when the value suits the token's type, else the code that says why not. */
export function tokenProblem(spec: TokenSpec, value: string): ProblemCode | null {
  if (/var\s*\(/i.test(value)) return 'bad_value';
  switch (spec.type) {
    case 'colour':
      return colourOk(value) ? null : 'bad_value';
    case 'length':
      return lengthOk(value, spec.nonNegative === true) ? null : 'bad_value';
    case 'time': {
      const ms = timeMilliseconds(value);
      if (ms === null) return 'bad_value';
      return ms >= spec.minMs && ms <= spec.maxMs ? null : 'out_of_range';
    }
    case 'number': {
      if (!PLAIN_NUMBER.test(value)) return 'bad_value';
      const number = Number(value);
      if (spec.integer === true && !Number.isInteger(number)) return 'out_of_range';
      return number >= spec.min && number <= spec.max ? null : 'out_of_range';
    }
    case 'font':
      return FONT_STACKS.includes(value) ? null : 'unknown_font';
    case 'keyword':
      return spec.options.includes(value) ? null : 'unknown_keyword';
    case 'choice':
      return spec.options.some((option) => option.name === value) ? null : 'unknown_choice';
  }
}
