/**
 * What a web page says about itself, for those that show a link to it: its title, its tags, and the facts it writes down for machines
 * (JSON-LD). Not a parser of HTML: it walks from tag to tag once and reads those few, whatever else is broken around them.
 */
export type Said = {
  title: string;
  /** By name, lower case: `og:title`, `description`… In the page's order. */
  tags: Map<string, string[]>;
  /** What `<link>` says: `canonical`, `image_src`… */
  links: Map<string, string>;
  /** Every thing it describes, those inside others too, the outer ones first. */
  things: Thing[];
};
/** One thing of a page's JSON-LD. */
export type Thing = { readonly [name: string]: unknown };

const LONGEST_TAG = 20_000;
const MOST_TAGS = 400;
const MOST_THINGS = 400;
/** Lists and things looked into, to find those. */
const MOST_READ = 5000;
/** What stands inside these isn't tags. */
const RAW = new Set(['script', 'style', 'template', 'noscript', 'textarea', 'svg', 'iframe']);

export function saidBy(html: string): Said {
  const said: Said = { title: '', tags: new Map(), links: new Map(), things: [] };
  let read = 0;
  for (let at = html.indexOf('<'); at >= 0 && read < MOST_TAGS; at = html.indexOf('<', at)) {
    if (html.startsWith('<!--', at)) {
      at = after(html, '-->', at + 4);
      continue;
    }
    const name = /^<([a-z]+)(?=[\s/>])/i.exec(html.slice(at, at + 12))?.[1]?.toLowerCase();
    if (!name) {
      at++;
      continue;
    }
    const tag = attributesAt(html, at + name.length + 1);
    at = tag.end;
    if (name === 'meta') {
      read++;
      const key = (tag.has.property || tag.has.name || tag.has.itemprop || '').toLowerCase().trim();
      const value = tidy(tag.has.content ?? '');
      if (key && value) said.tags.set(key, [...(said.tags.get(key) ?? []), value]);
    } else if (name === 'link') {
      read++;
      for (const rel of (tag.has.rel ?? '').toLowerCase().split(/\s+/))
        if (rel && tag.has.href && !said.links.has(rel)) said.links.set(rel, tag.has.href.trim());
    } else if (name === 'title' || RAW.has(name)) {
      const from = at;
      const end = endOf(html, name, from);
      at = end;
      if (name === 'title') said.title ||= tidy(decoded(html.slice(from, end)));
      else if (name === 'script' && /^application\/ld\+json/i.test(tag.has.type?.trim() ?? ''))
        addThings(html.slice(from, end), said.things);
    }
  }
  return said;
}

const after = (html: string, mark: string, from: number) => {
  const at = html.indexOf(mark, from);
  return at < 0 ? html.length : at + mark.length;
};

/** Where the closing tag of this one begins. */
function endOf(html: string, name: string, from: number): number {
  for (let at = html.indexOf('</', from); at >= 0; at = html.indexOf('</', at + 2))
    if (html.slice(at + 2, at + 2 + name.length).toLowerCase() === name) return at;
  return html.length;
}

/** The attributes of a tag, and where it ends. */
function attributesAt(html: string, from: number): { has: Record<string, string>; end: number } {
  const has: Record<string, string> = Object.create(null);
  const text = html.slice(from, from + LONGEST_TAG);
  let read = 0;
  const one = /[\s/]*(?:([^\s/>=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>"']+)))?|(>))/y;
  for (let found = one.exec(text); found; found = one.exec(text)) {
    const [, name, double, single, bare, end] = found;
    read = one.lastIndex;
    if (end) return { has, end: from + read };
    if (name && !(name.toLowerCase() in has))
      has[name.toLowerCase()] = decoded(double ?? single ?? bare ?? '');
  }
  // It never ends, or it is broken: go on right behind it.
  const end = text.indexOf('>', read);
  return { has, end: end < 0 ? from + text.length : from + end + 1 };
}

const NAMED: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ndash: '–',
  mdash: '—',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
  laquo: '«',
  raquo: '»',
  hellip: '…',
  middot: '·',
  bull: '•',
  copy: '©',
  reg: '®',
  trade: '™',
  deg: '°',
  euro: '€',
  pound: '£',
  yen: '¥',
  szlig: 'ß',
  aelig: 'æ',
  oslash: 'ø',
  aring: 'å',
  ccedil: 'ç',
  ntilde: 'ñ',
};
/** `eacute`, `Uuml`…: a letter and its mark. */
const MARKS: Record<string, string> = {
  acute: '\u0301',
  grave: '\u0300',
  circ: '\u0302',
  uml: '\u0308',
  tilde: '\u0303',
};
export const decoded = (text: string): string =>
  text.replace(/&(?:#(\d{1,7})|#x([\da-f]{1,6})|([a-z]{2,8}));?/gi, (all, ten, hex, name) => {
    if (ten || hex) {
      const code = Number.parseInt(ten ?? hex, ten ? 10 : 16);
      return code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code < 0xe000)
        ? String.fromCodePoint(code)
        : '';
    }
    const known = NAMED[name] ?? NAMED[name.toLowerCase()];
    if (known) return known;
    const [, letter, mark] = /^([a-z])(acute|grave|circ|uml|tilde)$/i.exec(name) ?? [];
    return letter && mark ? `${letter}${MARKS[mark] ?? ''}`.normalize('NFC') : all;
  });

/** One line: no signs that steer a screen or turn the writing around, no rows of blanks. */
export const tidy = (text: string): string =>
  text
    .replace(/[\p{Cc}\p{Zl}\p{Zp}\u200b\u200e\u200f\u202a-\u202e\u2060-\u206f\ufeff]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

function addThings(json: string, to: Thing[]): void {
  let read: unknown;
  try {
    // Some pages wrap it as if it were a comment.
    read = JSON.parse(
      json.replace(/^\s*(?:\/\*.*?\*\/|<!--|\/\/<!\[CDATA\[)|(?:-->|\/\/\]\]>)\s*$/g, ''),
    );
  } catch {
    return;
  }
  const wait = [read];
  for (let at = 0; at < wait.length && to.length < MOST_THINGS; at++) {
    const one = wait[at];
    if (typeof one !== 'object' || one === null) continue;
    if (!Array.isArray(one) && (one as Thing)['@type']) to.push(one as Thing);
    for (const value of Object.values(one)) {
      if (wait.length >= MOST_READ) break;
      if (typeof value === 'object' && value !== null) wait.push(value);
    }
  }
}
