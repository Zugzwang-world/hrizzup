/**
 * Reads what comes back from somebody's AI: an answer in words with JSON somewhere in it, in a fence or not, with curly quotes, bare
 * names, comments, commas too many or missing, or cut off in the middle. It takes what is whole and leaves the rest, and never runs
 * anything. What it finds is only a wish: every move is checked after.
 */
type Found = Record<string, unknown>;
export type Answer = {
  moves: Found[];
  /** What it said to the person. */
  say?: string;
  /** The end is missing: one move was only half there. */
  isCut: boolean;
};

const DOUBLE = '"“”„‟«»';
const SINGLE = "'‘’‚`";
const QUOTES = DOUBLE + SINGLE;
const NAME = /^[\w$-]+/;
const SPACE = /[\s\u200b\ufeff\u00a0]/;
const LISTS = ['moves', 'changes', 'steps', 'actions', 'edits'];
const DOES = ['do', 'move', 'action', 'type'];
const LAYERS = 3;
const DEEP = 40;
/** Letters read for one answer, however often it starts anew: nobody keeps us busy with a million brackets. */
const MOST_READ = 3_000_000;
/** An example of ours that came back with the answer: no page has such an id. */
const isOurs = (move: Found) => /_example\b/.test(JSON.stringify(move));

type Half = { value: unknown; end: number; isWhole: boolean };
/** Objects the text ended in the middle of. */
const halves = new WeakSet<object>();

/** One value that starts at `from`. */
function readAt(text: string, from: number): Half {
  let i = from;
  let isWhole = true;

  const skip = () => {
    for (;;) {
      while (SPACE.test(text[i] ?? '')) i++;
      if (text.startsWith('//', i)) {
        while (i < text.length && text[i] !== '\n') i++;
      } else if (text.startsWith('/*', i)) {
        const end = text.indexOf('*/', i);
        i = end < 0 ? text.length : end + 2;
      } else return;
    }
  };
  const past = (at: number, what: RegExp) => {
    let next = at;
    while (what.test(text[next] ?? '')) next++;
    return next;
  };
  /** Could a value or a name begin here? */
  const begins = (at: number) => {
    const next = past(at, SPACE);
    const sign = text[next];
    if (sign === undefined || QUOTES.includes(sign) || /[{[\d\-}\]]/.test(sign)) return true;
    const some = text.slice(next, next + 40);
    return /^(?:true|false|null|None|True|False)\b/.test(some) || /^[A-Za-z_]\w*\s*:/.test(some);
  };
  /** A quote ends a text only where something of the form around it follows. */
  const isEnd = (at: number) => {
    const next = past(at, SPACE);
    const sign = text[next];
    if (sign === undefined || sign === ':' || sign === '}' || sign === ']') return true;
    return sign === ',' && begins(past(next, /[\s\u00a0,]/));
  };
  const letters = (): string => {
    const first = text[i] as string;
    const ends = first === '"' ? '"' : SINGLE.includes(first) ? SINGLE : DOUBLE;
    let out = '';
    for (i++; i < text.length; i++) {
      const sign = text[i] as string;
      if (sign === '\\') {
        const next = text[++i];
        if (next === undefined) break;
        if (next === 'u') {
          const code = Number.parseInt(text.slice(i + 1, i + 5), 16);
          i += 4;
          out += Number.isNaN(code) ? '' : String.fromCharCode(code);
        } else out += { n: '\n', t: '\t', r: '' }[next] ?? next;
      } else if (ends.includes(sign) && isEnd(i + 1)) {
        i++;
        return out;
      } else out += sign;
    }
    isWhole = false;
    return out;
  };
  const bare = (): unknown => {
    const word = /^[^\s,:}\]]+/.exec(text.slice(i, i + 400))?.[0];
    if (!word) {
      i++;
      return undefined;
    }
    i += word.length;
    if (i >= text.length) isWhole = false;
    if (/^-?\d+(?:\.\d+)?$/.test(word)) return Number(word);
    if (/^true$/i.test(word)) return true;
    if (/^false$/i.test(word)) return false;
    return /^(?:null|None|undefined)$/.test(word) ? null : word;
  };
  const value = (deep: number): unknown => {
    skip();
    const sign = text[i];
    if (sign === undefined || deep > DEEP) {
      isWhole = false;
      i = deep > DEEP ? text.length : i;
      return undefined;
    }
    if (sign === '{') return object(deep);
    if (sign === '[') return array(deep);
    return QUOTES.includes(sign) ? letters() : bare();
  };
  const name = (): string | null => {
    if (QUOTES.includes(text[i] as string)) return letters();
    const found = NAME.exec(text.slice(i, i + 80))?.[0] ?? null;
    i += found?.length ?? 1;
    return found;
  };
  const object = (deep: number): Found => {
    const out: Found = {};
    i++;
    while (isWhole) {
      skip();
      const sign = text[i];
      if (sign === undefined) isWhole = false;
      if (sign === undefined || sign === ']') break;
      if (sign === '}') {
        i++;
        break;
      }
      const called = sign === ',' ? null : name();
      if (sign === ',') i++;
      if (called === null) continue;
      skip();
      if (text[i] !== ':') continue;
      i++;
      const one = value(deep + 1);
      if (one !== undefined && called !== '__proto__') out[called] = one;
    }
    if (!isWhole) halves.add(out);
    return out;
  };
  const array = (deep: number): unknown[] => {
    const out: unknown[] = [];
    i++;
    while (isWhole) {
      skip();
      const sign = text[i];
      if (sign === undefined) isWhole = false;
      if (sign === undefined || sign === '}') break;
      if (sign === ']') {
        i++;
        break;
      }
      if (sign === ',') {
        i++;
        continue;
      }
      const one = value(deep + 1);
      if (one !== undefined) out.push(one);
    }
    return out;
  };
  const found = value(0);
  return { value: found, end: i, isWhole };
}

const isObject = (one: unknown): one is Found =>
  typeof one === 'object' && one !== null && !Array.isArray(one);
const isEmpty = (one: unknown) => Array.isArray(one) && one.length === 0;
const isCutOff = (one: object) => halves.has(one);

/** One value out of a text that is meant to be JSON, or undefined. */
export function readLoose(text: string): unknown {
  const at = past(text);
  if (!/[[{]/.test(text[at] ?? '')) return undefined;
  const { value, isWhole } = readAt(text, at);
  return isWhole ? value : undefined;
}
const past = (text: string) => text.search(/\S/);

/** Every move in an answer, in order, and what it said to the person. */
export function movesIn(text: string, layer = 0, budget = { left: MOST_READ }): Answer {
  const out: Answer = { moves: [], isCut: false };
  const inside = (words: string) => {
    if (layer >= LAYERS) return;
    const more = movesIn(words, layer + 1, budget);
    out.moves.push(...more.moves);
    out.isCut ||= more.isCut;
    if (more.say !== undefined) out.say ??= more.say;
  };
  const collect = (value: unknown) => {
    if (typeof value === 'string') {
      if (/^\s*[[{]/.test(value)) inside(value);
    } else if (Array.isArray(value)) {
      for (const one of value) if (typeof one === 'string' || isObject(one)) collect(one);
    } else if (isObject(value)) {
      const had = out.moves.length;
      const list = listIn(value);
      if (list) collect(value[list]);
      else if (isCutOff(value)) out.isCut ||= Object.keys(value).length > 0;
      else if (isMove(value) && !isOurs(value)) out.moves.push(value);
      // A list with nothing in it to use is our own form or example, and what it says is ours too.
      const isAnswer = !list || isEmpty(value[list]) || out.moves.length > had || out.isCut;
      if (typeof value.say === 'string' && isAnswer) out.say ??= value.say;
    }
  };
  let i = 0;
  while (i < text.length && budget.left > 0) {
    const opens = text[i] === '{' || text[i] === '[';
    if (
      !opens ||
      !/^[[{]\s*(?:["“”„'‘’«{[\]}]|\/[/*]|[A-Za-z_]\w*\s*:)/.test(text.slice(i, i + 60))
    ) {
      i++;
      continue;
    }
    const { value, end, isWhole } = readAt(text, i);
    budget.left -= end - i;
    const had = out.moves.length;
    const said = out.say;
    collect(value);
    const isUseful = out.moves.length > had || out.say !== said;
    const isSomething = isWhole && isObject(value) && Object.keys(value).length > 0;
    i = isUseful || isSomething ? Math.max(end, i + 1) : i + 1;
  }
  if (out.moves.length === 0 && out.say === undefined && layer < LAYERS && text.includes('\\"')) {
    return movesIn(
      text.replace(/\\([\\"nt])/g, (_, one) => ({ n: '\n', t: '\t' })[one as 'n'] ?? one),
      layer + 1,
      budget,
    );
  }
  return out;
}
const listIn = (one: Found) =>
  LISTS.find((name) => Array.isArray(one[name]) || typeof one[name] === 'string');
/** `{"do": "light", …}`, or `{"light": {…}}` as some write it. */
const isMove = (one: Found) => {
  const names = Object.keys(one);
  return (
    DOES.some((name) => typeof one[name] === 'string') ||
    (names.length === 1 && isObject(one[names[0] as string]))
  );
};
