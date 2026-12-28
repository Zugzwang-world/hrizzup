import type { Json, Way } from '../page.ts';
import type { Act, BandLook, Dial, Need, Pattern, Rest, Where } from '../pattern.ts';
import { SORTS, type Sort, TRAITS, type Trait } from '../see.ts';
import type { Ask, Facets } from '../types.ts';
import { GOES, LISTS, type ListName, VERBS, type Verb } from '../words.ts';

/**
 * Reads the book. A move is written in a few short lines, so that a person can read a page of them and
 * strike one, and so that all of them together stay small enough to travel to a browser:
 *
 *     list-strip band 2 c4 c22 home=film
 *     ? list pictured shown !few
 *     > way list strip edge=window
 *     Let “{list}” run past like a film strip, from edge to edge.
 *     Each one has a picture. In a row, people meet them one after the other.
 *     Let {list} run past in a strip
 *
 * The first line: its name, its verb, its stage, what it rests on, the part of life it comes from
 * (`home=`), and the pages it suits (`mood=`, `goes=`, `job=`). `?`: what the page must have (`!` before
 * a trait: must not; `no` before a sort: has none). `>`: what it does. `=`: what it asks, and what the
 * answer tells. Then what a person reads, why, and the line for the history. A mistake in here is a
 * thrown error, and a test reads the whole book.
 *
 * In what a move does, `{value}` is the person's answer, `{list*}` what something is called and
 * `{item.picture}` a field of a line of a list.
 */
const WAYS: readonly Way[] = ['one', 'side', 'grid', 'strip', 'list', 'full', 'free'];
const DIALS: readonly Dial[] = ['night', 'messy', 'loud', 'worn'];

/** The one word of a fixed list that a short word means: `film` is "film and television". */
function full<T extends string>(list: readonly T[], short: string): T {
  const same = list.find((word) => word === short.replace(/_/g, ' '));
  if (same) return same;
  const found = list.filter((word) => word.split(/[ -]/).includes(short));
  if (found.length !== 1 || !found[0]) throw new Error(`“${short}” means ${found.length} words`);
  return found[0];
}

const isOne = <T extends string>(list: readonly T[], word: string | undefined): word is T =>
  (list as readonly string[]).includes(word ?? '');

/** Splits at spaces, but keeps "quoted text" and {json} whole. */
function parts(line: string): string[] {
  const out: string[] = [];
  let now = '';
  let deep = 0;
  let quoted = false;
  for (const letter of line) {
    if (letter === '"') quoted = !quoted;
    if (!quoted && letter === '{') deep += 1;
    if (!quoted && letter === '}') deep -= 1;
    if (letter === ' ' && !quoted && deep === 0) {
      if (now) out.push(now);
      now = '';
    } else now += letter;
  }
  if (now) out.push(now);
  return out;
}

const plain = (word: string) => word.replace(/^"|"$/g, '');

function options(words: readonly string[]): { rest: string[]; set: Record<string, string> } {
  const rest: string[] = [];
  const set: Record<string, string> = {};
  for (const word of words) {
    const at = word.search(/=/);
    if (at > 0 && !word.startsWith('{') && !word.startsWith('"')) {
      set[word.slice(0, at)] = plain(word.slice(at + 1));
    } else rest.push(word);
  }
  return { rest, set };
}

/** `goes=film+music mood=cozy`: words of the fixed lists. */
function facets(set: Readonly<Record<string, string>>): Facets {
  const out: Record<string, string[]> = {};
  for (const [name, words] of Object.entries(set)) {
    if (!(name in LISTS)) continue;
    const list = LISTS[name as ListName] as readonly string[];
    out[name] = words.split('+').map((word) => full(list, word));
  }
  return out as Facets;
}

function needOf(text: string): Need {
  const { rest, set } = options(parts(text));
  const none = rest[0] === 'no';
  if (none) rest.shift();
  const [first = '', second] = (rest[0] ?? '').split(':');
  const [as, sort] = second ? [first, second] : [undefined, first];
  if (!isOne<Sort>(SORTS, sort)) throw new Error(`there is no sort called ${sort}`);
  const trait = (word: string): Trait => {
    if (!isOne<Trait>(TRAITS, word)) throw new Error(`there is no trait called ${word}`);
    return word;
  };
  const is = rest.slice(1).filter((word) => !word.startsWith('!'));
  const not = rest.slice(1).filter((word) => word.startsWith('!'));
  const { goes, job, kind, doing } = facets(set);
  return {
    a: sort,
    ...(as ? { as } : {}),
    ...(is.length ? { is: is.map(trait) } : {}),
    ...(not.length ? { not: not.map((word) => trait(word.slice(1))) } : {}),
    ...(goes ? { goes } : {}),
    ...(job ? { job } : {}),
    ...(kind ? { kind } : {}),
    ...(doing ? { doing } : {}),
    ...(none ? { none } : {}),
  };
}

/** Two needs never go by one name, or the second would look for something that is already taken. */
function needsOf(texts: readonly string[]): Need[] {
  const needs = texts.map(needOf);
  const names = needs.filter((need) => !need.none).map((need) => need.as ?? need.a);
  if (new Set(names).size < names.length) throw new Error('two needs have one name');
  return needs;
}

function bandOf(words: readonly string[]): BandLook | undefined {
  const { rest, set } = options(words);
  const look: BandLook = {};
  const way = rest.find((word) => isOne(WAYS, word));
  if (way) look.way = way as Way;
  if (set.wide) look.wide = Number(set.wide) as 2 | 3 | 4;
  if (set.air) look.air = set.air as 'close';
  if (set.edge) look.edge = set.edge as 'page';
  if (set.title) look.title = set.title;
  return Object.keys(look).length > 0 ? look : undefined;
}

function whereOf(word: string | undefined): Where {
  if (word === 'top' || word === 'second' || word === 'end') return { at: word };
  const [at, of] = (word ?? '').split(':');
  if ((at === 'after' || at === 'before' || at === 'with' || at === 'in') && of) return { at, of };
  throw new Error(`“${word}” is no place`);
}

/** Our own things, as the short words `words "…"`, `list list`, `picture {value}` say them. */
function thingOf(is: string, what: string): Json {
  if (what.startsWith('{') && what.includes(':')) return JSON.parse(what);
  const text = plain(what);
  switch (is) {
    case 'own/title':
    case 'own/words':
      return { text };
    case 'own/picture':
      return { picture: text };
    case 'own/list':
      return { title: `{${text}*}`, items: { $from: `lists/{${text}#}`, as: 'own' } };
    case 'own/player':
      return { link: text, title: text };
    case 'own/links':
      return { links: { $from: 'facts/links' } };
    case 'own/facts':
      return {};
    default:
      throw new Error(`${is} is written as {…}`);
  }
}

function lookOf(set: Readonly<Record<string, string>>): Json {
  const own = ['as', 'size', 'align', 'shape', 'way'].filter((name) => set[name]);
  return Object.fromEntries(own.map((name) => [name, set[name] as string]));
}

function actOf(text: string): Act {
  const [act, ...words] = parts(text);
  const { rest, set } = options(words);
  const [of = '', to = '', more] = rest;
  switch (act) {
    case 'way':
      return { act, of, ...bandOf(words.slice(1)) };
    case 'own':
      return { act, of, ...bandOf(words.slice(1)) };
    case 'up':
      if (to !== 'top' && to !== 'second' && to !== 'end') throw new Error(`up to ${to}?`);
      return { act, of, to };
    case 'first':
    case 'hide':
    case 'split':
      return { act, of };
    // `next words to picture`, or `next picture to title before`.
    case 'next':
      return { act, of, to: more ?? '', ...(rest[3] === 'before' ? { side: 'before' } : {}) };
    case 'span':
      return { act, of, to: Number(to) as 2 };
    case 'gather':
      return { act, of: 'picture', way: of as 'wall' };
    case 'gather-days':
      return { act: 'gather', of: 'day', way: of as 'strip' };
    case 'title':
    case 'name':
      return { act, of };
    case 'put': {
      const is = `own/${of}`;
      const bare = ['own/facts', 'own/links', 'own/met'].includes(is);
      const where = whereOf(bare ? to : more);
      const band = bandOf(words.slice(bare ? 2 : 3));
      const look = lookOf(set);
      return {
        act: 'add',
        is,
        fill: bare ? thingOf(is === 'own/met' ? 'own/facts' : is, '') : thingOf(is, to),
        where,
        ...(Object.keys(look as object).length ? { look } : {}),
        ...(band ? { band } : {}),
      };
    }
    case 'piece': {
      const band = bandOf(words.slice(1));
      return {
        act,
        wants: facets(set),
        ...(set.pour ? { pour: set.pour } : {}),
        where: whereOf(of),
        ...(band ? { band } : {}),
      };
    }
    case 'swap':
      return { act, of, wants: facets(set), ...(set.pour ? { pour: set.pour } : {}) };
    case 'answer':
      return { act, of };
    case 'write':
      return { act, of, field: to, to: plain(more ?? '') };
    case 'dress': {
      const [field, value] = Object.entries(set)[0] ?? [];
      if (!field || !value) throw new Error('dress it as what?');
      return { act, of, field, to: value };
    }
    case 'back':
      return { act, of, words: plain(to) };
    case 'opens':
      return { act, of, to: plain(to) };
    case 'power':
      return { act, of, to };
    case 'light':
      return { act, to: of as 'day' };
    case 'dial': {
      const [which, by, thing] = rest;
      if (!isOne(DIALS, which)) throw new Error(`there is no dial called ${which}`);
      return { act, which, by: Number(by), ...(thing ? { of: thing } : {}) };
    }
    case 'text':
    case 'hand':
      return { act, to: of };
    case 'letters':
      return { act, way: of, ...(to ? { set: to } : {}) };
    case 'tie':
    case 'floor':
      return { act, to: of, ...(to ? { of: to } : {}) };
    case 'ground':
      return { act, of };
    case 'room':
      return { act, called: plain(of), takes: rest.slice(1) };
    case 'fact':
      return { act, which: of as 'hours' };
    case 'list':
      return { act, called: plain(of), as: to };
    case 'item':
      return { act, of, set: to as 'note' };
    case 'row':
    case 'link':
      return { act, of, says: plain(to) };
    default:
      throw new Error(`nothing is done by “${act}”`);
  }
}

/** r3: the founder's third rule. c14: the fourteenth finding of the study of composition. */
function restOf(id: string): Rest {
  const [, letter, n] = id.match(/^([rc])(\d+)$/) ?? [];
  if (letter === 'r') return { source: 5, id: `rule/${n}` };
  if (letter === 'c') return { source: 4, id: `composition/${n}` };
  return { source: 4, id: `element/${id}` };
}

const TAKES: readonly Ask['takes'][] = [
  ...(['line', 'words', 'picture', 'song', 'place'] as const),
  ...(['day', 'link', 'hours', 'list', 'sound'] as const),
];

function moveOf(text: string): Pattern {
  const lines = text.split('\n').map((line) => line.trim());
  const { rest, set } = options((lines.shift() ?? '').split(/\s+/));
  const [id = '', verb, stage, ...rests] = rest;
  try {
    if (!isOne<Verb>(VERBS, verb)) throw new Error(`there is no verb called ${verb}`);
    if (rests.length === 0) throw new Error('it rests on nothing');
    const take = (sign: string) =>
      lines
        .filter((line) => line.startsWith(`${sign} `))
        .flatMap((line) => line.slice(2).split(' ; '));
    const [says = '', why = '', done = '', extra] = lines.filter((line) => !/^[?>=] /.test(line));
    if (!says || !why || !done || extra) throw new Error('it needs three lines: says, why, done');
    const asked = lines.find((line) => line.startsWith('= '));
    const [, takes, ask, tells] = asked?.match(/^= (\w+) (.+) \/ (.+)$/) ?? [];
    if (asked && (!isOne(TAKES, takes) || !ask || !tells)) throw new Error('what does it ask?');
    const on = facets(set);
    return {
      id,
      verb,
      stage: Number(stage) as 1 | 2 | 3,
      when: needsOf(take('?')),
      do: take('>').map(actOf),
      says,
      why,
      done,
      ...(asked ? { asks: { takes, ask, tells } as Ask } : {}),
      ...(set.home ? { home: set.home.split('+').map((word) => full(GOES, word)) } : {}),
      ...(Object.keys(on).length ? { on } : {}),
      rests: rests.map(restOf),
    };
  } catch (error) {
    throw new Error(`${id}: ${error instanceof Error ? error.message : error}`);
  }
}

/** A page of the book: moves with an empty line between them. */
export function readMoves(book: string): Pattern[] {
  return book
    .trim()
    .split(/\n\s*\n/)
    .map((text) => moveOf(text.trim()));
}
