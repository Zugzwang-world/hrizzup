import { codePoints } from './css-value.ts';
import { SETTINGS_MAX_BYTES } from './envelope.ts';
import { FONT_STACKS } from './fonts.ts';
import { LINK_MAX, type LinkField, schemesOf } from './links.ts';
import { jsonbTextBytes } from './size.ts';
import { textOk } from './text.ts';
import { timeMilliseconds } from './tokens.ts';
import type { ElementRecord, Field, LinkScheme, TokenSpec } from './types.ts';

/**
 * Settings made from a record (design, section 13): the defaults, the longest and the shortest content it
 * allows, and seeded random ones. They are what the tests, the sandbox and P2's builder start from; every
 * sample is deterministic.
 */

export type Settings = {
  tokens: { [name: string]: string };
  slots: { [name: string]: unknown };
};

/** `{tokens: {}, slots: each slot's default}`: what a newly added element starts from. */
export function defaultSettings(record: ElementRecord): Settings {
  const slots: { [name: string]: unknown } = {};
  for (const [name, slot] of Object.entries(record.slots))
    slots[name] = structuredClone(slot.default);
  return { tokens: {}, slots };
}

/** Every token named at its own default; a choice by its default option's name. */
export function defaultTokens(record: ElementRecord): { [name: string]: string } {
  return Object.fromEntries(
    Object.entries(record.tokens).map(([name, spec]) => [name, spec.default]),
  );
}

// ---------------------------------------------------------------------------------------------
// The longest content
// ---------------------------------------------------------------------------------------------

/**
 * Where an item stands among every item of its list field across the whole longest sample (design, section 13):
 * `index` counts them in order (a nested list's items continue from its parent's), `count` is how many there are,
 * and `cap` keeps at most that many different values. Texts and addresses end in the item's number, nothing else
 * changes.
 */
type Position = { readonly index: number; readonly count: number; readonly cap: number };

/** The item's number as the digits that end its texts: zero-padded to the width the most different values need. */
function positionDigits(position: Position | undefined): string {
  if (position === undefined) return '';
  const different = Math.min(position.count, position.cap);
  return String(position.index % position.cap).padStart(String(different - 1).length, '0');
}

/** `text` with its last characters (as many as the digits, but never more than `room`) written as the digits. */
function endWith(text: string, digits: string, room = text.length): string {
  const used = Math.min(digits.length, room, text.length);
  return used === 0 ? text : text.slice(0, text.length - used) + digits.slice(digits.length - used);
}

/** The widest Latin letter first, then more of the same, cut to exactly `max` and never ending in a space. */
function longestText(max: number): string {
  if (max <= 0) return '';
  let text = 'W'.repeat(Math.min(max, 24));
  while (text.length < max) text += ' Wwwww';
  text = text.slice(0, max);
  return text.endsWith(' ') ? `${text.slice(0, -1)}w` : text;
}

/** As a text, with one new line at its middle when it is long enough to have one. */
function longestLongText(max: number): string {
  const text = longestText(max);
  if (max < 40) return text;
  const middle = Math.floor(max / 2);
  return `${text.slice(0, middle)}\n${text.slice(middle + 1)}`;
}

/** `wwwwwwwwww-` repeated, cut to `max` with no hyphen at either end. */
function longestSlug(max: number): string {
  if (max <= 0) return '';
  const text = 'wwwwwwwwww-'.repeat(Math.ceil(max / 11) + 1).slice(0, max);
  return text.endsWith('-') ? `${text.slice(0, -1)}w` : text;
}

/** The first of https, http, mailto and tel a field allows. */
function firstScheme(field: LinkField): LinkScheme {
  const allowed = schemesOf(field);
  return (
    (['https', 'http', 'mailto', 'tel'] as const).find((scheme) => allowed.includes(scheme)) ??
    'https'
  );
}

/**
 * A `mailto:` address of exactly `length` characters (261 is the most: `mailto:` and an address of 254). The
 * item's digits, if any, end its local part.
 */
function longestMailto(length: number, digits = ''): string {
  const total = Math.min(length, 261);
  const local = Math.min(64, total - 17);
  const domainLetters = total - 16 - local;
  const labels = Math.ceil((domainLetters + 1) / 64);
  const letters = domainLetters - (labels - 1);
  const parts: string[] = [];
  for (let i = 0; i < labels; i++) {
    parts.push('w'.repeat(Math.floor(letters / labels) + (i < letters % labels ? 1 : 0)));
  }
  return `mailto:${endWith('w'.repeat(local), digits)}@${parts.join('.')}.example`;
}

function longestLink(field: LinkField, position?: Position): string {
  const max = field.max ?? LINK_MAX;
  const digits = positionDigits(position);
  switch (firstScheme(field)) {
    case 'https':
      return `https://example.com/${endWith('a'.repeat(Math.min(max, 120) - 20), digits)}`;
    case 'http':
      return `http://example.com/${endWith('a'.repeat(Math.min(max, 120) - 19), digits)}`;
    case 'mailto':
      return longestMailto(max, digits);
    case 'tel':
      return `tel:+${endWith('1'.repeat(Math.min(max, 37) - 5), digits)}`;
  }
}

/** What a list field's items may be capped at, by the field's path (`posts[]`, `posts[].tags[]`). */
type Caps = ReadonlyMap<string, number>;

/**
 * `position` is `undefined` outside any list; a list gives each of its items its own, and a group passes its own
 * on. `path` is the field's own, and `count` how many items the nearest enclosing list field holds in all.
 */
function longestValue(
  field: Field,
  caps: Caps,
  path: string,
  position?: Position,
  count = 1,
): unknown {
  switch (field.kind) {
    case 'text':
      return field.pattern === 'slug'
        ? endWith(longestSlug(field.max), positionDigits(position))
        : endWith(longestText(field.max), positionDigits(position));
    case 'long_text':
      return endWith(longestLongText(field.max), positionDigits(position));
    case 'number':
      return field.max;
    case 'boolean':
      return true;
    case 'choice':
      return field.options[field.options.length - 1]?.name;
    case 'date':
      return '2099-12-31';
    case 'link':
    case 'profile_link':
      return longestLink(field, position);
    case 'list': {
      const total = count * field.max;
      const first = (position?.index ?? 0) * field.max;
      const cap = caps.get(`${path}[]`) ?? Number.POSITIVE_INFINITY;
      return Array.from({ length: field.max }, (_, i) =>
        longestValue(field.of, caps, `${path}[]`, { index: first + i, count: total, cap }, total),
      );
    }
    case 'group':
      return Object.fromEntries(
        Object.entries(field.fields).map(([name, inner]) => [
          name,
          longestValue(inner, caps, `${path}.${name}`, position, count),
        ]),
      );
  }
}

/** Every list field under `field`, with how many items it holds in all in the longest sample, the deepest first. */
function listFields(field: Field, path: string, count = 1): { path: string; count: number }[] {
  const found: { path: string; count: number }[] = [];
  const walk = (inner: Field, at: string, held: number): void => {
    if (inner.kind === 'list') {
      const total = held * inner.max;
      found.push({ path: `${at}[]`, count: total });
      walk(inner.of, `${at}[]`, total);
    } else if (inner.kind === 'group') {
      for (const [name, one] of Object.entries(inner.fields)) walk(one, `${at}.${name}`, held);
    }
  };
  walk(field, path, count);
  const depth = (list: { path: string }): number => list.path.split('[]').length;
  return found.sort((a, b) => depth(b) - depth(a));
}

/**
 * Tokens `{}`, every field at its most, and the items of every list all different (each text and address ends in
 * its item's number, at the same length). A record's own rule over its slots can refuse that many different values
 * (the blog's "at most 8 distinct tags"): the numbers of the deepest list field that makes it pass then wrap at the
 * largest count the rule accepts. The longest list loses its last item until the whole fits 32 KB.
 */
export function longestSettings(record: ElementRecord): Settings {
  const caps = new Map<string, number>();
  const build = (): { [name: string]: unknown } =>
    Object.fromEntries(
      Object.entries(record.slots).map(([name, slot]) => [name, longestValue(slot, caps, name)]),
    );
  let slots = build();
  const refused = (): boolean => (record.refine?.(slots).length ?? 0) > 0;
  if (refused()) {
    const lists = Object.entries(record.slots).flatMap(([name, slot]) => listFields(slot, name));
    search: for (const list of lists) {
      for (let cap = list.count - 1; cap >= 1; cap--) {
        caps.set(list.path, cap);
        slots = build();
        if (!refused()) break search;
      }
      caps.delete(list.path);
    }
    slots = build();
    if (refused())
      throw new Error(
        `${record.key}@${record.version}: its longest content can't pass its own rule`,
      );
  }
  const settings: Settings = { tokens: {}, slots };
  while (jsonbTextBytes(settings) > SETTINGS_MAX_BYTES) {
    let longest: string | undefined;
    let longestBytes = -1;
    for (const [name, slot] of Object.entries(record.slots)) {
      const items = slots[name];
      if (slot.kind !== 'list' || !Array.isArray(items) || items.length <= slot.min) continue;
      const bytes = jsonbTextBytes(items);
      if (bytes > longestBytes) {
        longest = name;
        longestBytes = bytes;
      }
    }
    if (longest === undefined)
      throw new Error(`${record.key}@${record.version}: its longest content can't fit 32 KB`);
    (slots[longest] as unknown[]).pop();
  }
  return settings;
}

// ---------------------------------------------------------------------------------------------
// The shortest content
// ---------------------------------------------------------------------------------------------

const SHORTEST_LINK: { readonly [scheme in LinkScheme]: string } = {
  https: 'https://example.com/',
  http: 'http://example.com/',
  mailto: 'mailto:w@example.com',
  tel: 'tel:+111',
};

function shortestValue(field: Field): unknown {
  switch (field.kind) {
    case 'text':
      return (field.pattern === 'slug' ? 'w' : 'W').repeat(field.min);
    case 'long_text':
      return 'W'.repeat(field.min);
    case 'number':
      return field.min;
    case 'boolean':
      return false;
    case 'choice':
      return field.options[0]?.name;
    case 'date':
      return '1900-01-01';
    case 'link':
    case 'profile_link':
      return field.required === true ? SHORTEST_LINK[firstScheme(field)] : '';
    case 'list':
      return Array.from({ length: field.min }, () => shortestValue(field.of));
    case 'group':
      return Object.fromEntries(
        Object.entries(field.fields).map(([name, inner]) => [name, shortestValue(inner)]),
      );
  }
}

/** Tokens `{}`, every field at its least: `''` or `min` letters, `min` items, the first option, the first date. */
export function shortestSettings(record: ElementRecord): Settings {
  const slots: { [name: string]: unknown } = {};
  for (const [name, slot] of Object.entries(record.slots)) slots[name] = shortestValue(slot);
  return { tokens: {}, slots };
}

// ---------------------------------------------------------------------------------------------
// Random settings
// ---------------------------------------------------------------------------------------------

/** A small seeded generator (mulberry32): the same seed gives the same settings on every machine. */
function generator(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Random = () => number;
const whole = (random: Random, low: number, high: number): number =>
  low + Math.floor(random() * (high - low + 1));
const pick = <T>(random: Random, items: readonly T[]): T =>
  items[whole(random, 0, items.length - 1)] as T;

/** Pieces random text is made from: emoji with VS16 and ZWJ sequences, CJK, accents, quotes, backslashes and `<>&`. */
const TEXT_POOL = [
  'a',
  'b',
  'Z',
  '7',
  'Hello',
  'world',
  'Crème brûlée',
  'naïve café',
  'Ångström',
  '日本語',
  '漢字かな',
  'こんにちは',
  '😀',
  '👍🏽',
  '❤️',
  '👨‍👩‍👧‍👦',
  '🏳️‍🌈',
  '"quoted"',
  "it's",
  'back\\slash',
  '<b>&amp;</b>',
  'a & b',
  'x<y>z',
  ' ',
  ' ',
] as const;

function randomText(random: Random, length: number, multiline: boolean): string {
  if (length === 0) return '';
  for (let attempt = 0; attempt < 12; attempt++) {
    let text = '';
    while (codePoints(text) < length) text += pick(random, TEXT_POOL);
    const characters = Array.from(text).slice(0, length);
    if (multiline && length >= 3 && random() < 0.5) characters[whole(random, 1, length - 2)] = '\n';
    const candidate = characters.join('');
    if (textOk(candidate, multiline ? 'plain_text' : 'one_line')) return candidate;
  }
  return 'W'.repeat(length);
}

/** The slugs random settings use, so a record's rule over them (the blog's "at most 8 distinct tags") can hold. */
const SLUG_VOCABULARY = ['code', 'diy', 'life', 'music', 'a-b-c', 'x9'];

/** Slugs a record's rule refuses outright (the blog's `reserved_tag` refuses `all`), so the generator never draws them. */
const RESERVED_SLUGS: readonly string[] = ['all'];

function randomSlug(random: Random, min: number, max: number): string {
  const fitting = SLUG_VOCABULARY.filter((slug) => slug.length >= min && slug.length <= max);
  if (fitting.length > 0 && random() < 0.9) return pick(random, fitting);
  const length = whole(random, Math.max(min, 1), max);
  const letters = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let text = '';
  for (let i = 0; i < length; i++) {
    const hyphen = i > 0 && i < length - 1 && !text.endsWith('-') && random() < 0.15;
    text += hyphen ? '-' : pick(random, [...letters]);
  }
  return unreservedSlug(text);
}

/** A slug a record's rule reserves (the blog's `reserved_tag`) is never drawn: its last character becomes a digit. */
export function unreservedSlug(slug: string): string {
  return RESERVED_SLUGS.includes(slug) ? `${slug.slice(0, -1)}0` : slug;
}

/** `length` slugs, none twice: a slug already drawn is drawn again, up to 20 times (the vocabulary is small, so a repeat is rare). */
function randomSlugs(
  random: Random,
  field: { min: number; max: number },
  length: number,
): string[] {
  const slugs: string[] = [];
  for (let i = 0; i < length; i++) {
    let slug = randomSlug(random, field.min, field.max);
    for (let attempt = 0; attempt < 20 && slugs.includes(slug); attempt++) {
      slug = randomSlug(random, field.min, field.max);
    }
    slugs.push(slug);
  }
  return slugs;
}

/** How long a random text is: sometimes the shortest or the longest the field allows, else anywhere between. */
function randomLength(random: Random, min: number, max: number): number {
  const roll = random();
  if (roll < 0.15) return min;
  if (roll < 0.3) return max;
  return whole(random, min, max);
}

const LINKS: { readonly [scheme in LinkScheme]: readonly string[] } = {
  https: [
    'https://example.com/',
    'https://www.example.org/path/to/page?x=1&y=2#top',
    'https://xn--bcher-kva.example/',
    'https://sub.domain.example.co.uk/a%20b',
  ],
  http: ['http://example.com/', 'http://example.net/page.html'],
  mailto: [
    'mailto:hello@example.com',
    'mailto:first.last+tag@example.org',
    'mailto:roar@gummysaurus.example',
  ],
  tel: ['tel:+44-20-7946-0000', 'tel:0123456789', 'tel:+1.555.0100'],
};

function randomLink(random: Random, field: LinkField & { required?: boolean }): string {
  if (field.required !== true && random() < 0.15) return '';
  const max = field.max ?? LINK_MAX;
  const candidates = schemesOf(field)
    .flatMap((scheme) => LINKS[scheme])
    .filter((link) => link.length <= max);
  return pick(random, candidates.length > 0 ? candidates : [longestLink(field)]);
}

function randomValue(random: Random, field: Field): unknown {
  switch (field.kind) {
    case 'text':
      return field.pattern === 'slug'
        ? randomSlug(random, field.min, field.max)
        : randomText(random, randomLength(random, field.min, field.max), false);
    case 'long_text':
      return randomText(random, randomLength(random, field.min, field.max), true);
    case 'number': {
      if (field.integer === true) return whole(random, Math.ceil(field.min), Math.floor(field.max));
      const value = field.min + random() * (field.max - field.min);
      const rounded = Math.round(value * 10) / 10;
      return rounded >= field.min && rounded <= field.max ? rounded : field.min;
    }
    case 'boolean':
      return random() < 0.5;
    case 'choice':
      return pick(random, field.options).name;
    case 'date':
      return `${whole(random, 1900, 2100)}-${String(whole(random, 1, 12)).padStart(2, '0')}-${String(whole(random, 1, 28)).padStart(2, '0')}`;
    case 'link':
    case 'profile_link':
      return randomLink(random, field);
    case 'list': {
      const length = whole(random, field.min, field.max);
      // A list of slugs is a set of tags: none twice (the blog's rule `repeated_tag`).
      if (field.of.kind === 'text' && field.of.pattern === 'slug')
        return randomSlugs(random, field.of, length);
      return Array.from({ length }, () => randomValue(random, field.of));
    }
    case 'group':
      return Object.fromEntries(
        Object.entries(field.fields).map(([name, inner]) => [name, randomValue(random, inner)]),
      );
  }
}

const COLOUR_SAMPLES = [
  '#fff',
  '#0a0a0a',
  '#a1b2c3',
  '#a1b2c3d4',
  'rgb(10, 20, 30)',
  'hsl(120, 50%, 40%)',
  'rebeccapurple',
  'transparent',
];

function randomToken(random: Random, spec: TokenSpec): string {
  switch (spec.type) {
    case 'colour':
      return pick(random, COLOUR_SAMPLES);
    case 'length': {
      const a = whole(random, 0, 500);
      const b = whole(random, 1, 90);
      return pick(random, [
        `${a}px`,
        `${a / 10}rem`,
        `${b}%`,
        `min(${a}px, ${b}%)`,
        `calc(${b}% - ${a}px)`,
        `clamp(${a}px, ${b}vw, ${a + 100}px)`,
      ]);
    }
    case 'time': {
      const ms = whole(random, spec.minMs, spec.maxMs);
      return random() < 0.5 ? `${ms}ms` : `${ms / 1000}s`;
    }
    case 'number': {
      if (spec.integer === true)
        return String(whole(random, Math.ceil(spec.min), Math.floor(spec.max)));
      return String(Math.round((spec.min + random() * (spec.max - spec.min)) * 10) / 10);
    }
    case 'font':
      return pick(random, FONT_STACKS);
    case 'keyword':
      return pick(random, spec.options);
    case 'choice':
      return pick(random, spec.options).name;
  }
}

/**
 * Seeded random settings that are meant to pass the validator: a random subset of the record's tokens with a
 * valid value of each type, and every slot with random content within its limits. For the database fuzz test,
 * which asks the validator and `identity._settings_ok` the same thing.
 */
export function randomSettings(record: ElementRecord, seed: number): Settings {
  const random = generator(seed);
  let settings = randomOnce(record, random);
  // A rule over several slots (design 6.2, rule 12) may refuse what each slot allows: draw again, deterministically.
  for (
    let attempt = 0;
    attempt < 20 && (record.refine?.(settings.slots).length ?? 0) > 0;
    attempt++
  ) {
    settings = randomOnce(record, random);
  }
  return settings;
}

function randomOnce(record: ElementRecord, random: Random): Settings {
  const tokens: { [name: string]: string } = {};
  for (const [name, spec] of Object.entries(record.tokens)) {
    if (random() < 0.5) {
      const value = randomToken(random, spec);
      // A time written as seconds must still be a time the grammar reads exactly.
      tokens[name] =
        spec.type === 'time' && timeMilliseconds(value) === null ? spec.default : value;
    }
  }
  const slots: { [name: string]: unknown } = {};
  for (const [name, slot] of Object.entries(record.slots)) slots[name] = randomValue(random, slot);
  return { tokens, slots };
}
