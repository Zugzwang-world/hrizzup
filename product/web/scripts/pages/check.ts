import { isLinkShape, isUsernameShape, reservedNames, reservedSlugs } from '@hrizzup/core';
import { checkSettings, findRecord, jsonbTextBytes, textOk } from '@hrizzup/elements';
import type { PageFile } from './types.ts';

/**
 * What a sample page file must be before the seed writes anything (docs/design/pages.md, section 5.4): the seed refuses any file with
 * a problem, and `pages.test.ts` fails on one. Each problem is one line that names the file's username and the rule, never a value.
 *
 * The database checks the same limits again when it writes, so this is the early, readable refusal, and the one place the
 * rules that are the sample pages' own (made-up addresses, the blog list and the moon last) are kept.
 */

/** The database's limits (`identity.settings`), which a page file must fit with room to spare. */
export const LIMITS = {
  elementsPerPage: 250,
  linksPerPage: 20,
  displayNameCharacters: 80,
  /** A link's title (`identity._check_title`): the database refuses more than 60 characters. */
  linkTitleCharacters: 60,
  /** Half the 1 MB snapshot: what a file's settings may total (design, section 5.4, rule 5). */
  settingsTotalBytes: 512 * 1024,
} as const;

/** The only addresses a sample page may hold. */
const HOSTS: readonly string[] = ['example.com', 'example.org'];
const MAIL_DOMAIN = 'example.com';

/** A string that is an address of its own: a scheme straight after the first word, then something, and no space. */
const ADDRESS_LIKE = /^[a-z][a-z0-9+.-]*:[^\s]+$/i;
/**
 * A mail address inside other text: an `@` with a character before it that isn't a space, `@`, `:` or `/`, and one after it that isn't a
 * space or `@`. One character each side, not `+` (one or more): the answer is only ever yes or no, and `x+@y+` finds a match
 * exactly where `x@y` does, since each run can shrink to a single character. The `+` form is unanchored, so on a long string with
 * no `@` it tries every start and runs along the whole rest of it each time, which grows with the square of the length (a page
 * file's 250 long strings took 0.9 s, and the Quick checks' 5 s limit was crossed on a slow machine). This one runs once along the text.
 */
export const MAIL_LIKE = /[^\s@:/]@[^\s@]/;

/**
 * `true` when the text is one line of 1 to `max` characters, as the database keeps a `common.one_line` column: no space at
 * either end, none of the control or invisible characters the domain refuses, and its code checks (`textOk`, which
 * `element_records.test.ts` pins to the database's own domain). Characters are counted as `char_length` counts them, by code
 * point, so an emoji is one and a string of 60 of them fits a 60-character column.
 */
export function oneLine(text: string, max: number): boolean {
  const characters = [...text].length;
  return characters >= 1 && characters <= max && text.trim() === text && textOk(text, 'one_line');
}

/** Every string in a value, however deep. */
function* stringsIn(value: unknown): Generator<string> {
  if (typeof value === 'string') yield value;
  else if (Array.isArray(value)) for (const item of value) yield* stringsIn(item);
  else if (value !== null && typeof value === 'object') {
    for (const item of Object.values(value)) yield* stringsIn(item);
  }
}

/** Why a string isn't allowed in a sample page, or null when it is: addresses are made up, and no telephone number. */
export function addressProblem(text: string): string | null {
  if (/tel:/i.test(text)) return 'holds a tel: address';
  if (text.startsWith('//')) return 'holds an address with no scheme';
  if (ADDRESS_LIKE.test(text)) {
    const scheme = text.slice(0, text.indexOf(':')).toLowerCase();
    if (scheme === 'mailto') {
      const address = text.slice('mailto:'.length).toLowerCase();
      return address.endsWith(`@${MAIL_DOMAIN}`) && address.split('@').length === 2
        ? null
        : `holds a mail address outside @${MAIL_DOMAIN}`;
    }
    if (scheme !== 'https') return `holds an address with the scheme ${scheme}`;
    let host: string;
    try {
      host = new URL(text).hostname;
    } catch {
      return 'holds an address that is not one';
    }
    return HOSTS.includes(host) ? null : `holds an address outside ${HOSTS.join(' and ')}`;
  }
  return MAIL_LIKE.test(text) ? `holds a mail address outside @${MAIL_DOMAIN}` : null;
}

/** Every problem with one page file, in the order the rules are written; empty when it is fine. */
export function pageProblems(file: PageFile): string[] {
  const problems: string[] = [];
  const say = (rule: string) => problems.push(`${file.username}: ${rule}`);
  const names = Object.keys(file.elements);

  if (!isUsernameShape(file.username)) say("the username isn't a username's shape");
  if ((reservedNames as readonly string[]).includes(file.username)) say('the username is reserved');
  if (file.username.startsWith('run_'))
    say("the username starts with run_, the checks' own prefix");
  if (!['person', 'business', 'organisation'].includes(file.kind)) say('the kind is unknown');
  if (!oneLine(file.displayName, LIMITS.displayNameCharacters)) {
    say('the display name is not one trimmed line of 1 to 80 characters');
  }

  const [root, ...others] = file.links;
  if (!root || root.slug !== null || root.title !== null || root.listed !== true) {
    say('the first link is not the root, exactly { slug: null, title: null, listed: true }');
  }
  if (file.links.length > LIMITS.linksPerPage) say(`more than ${LIMITS.linksPerPage} links`);
  const slugs = new Set<string>();
  for (const link of others) {
    if (typeof link.slug !== 'string') {
      say('a link after the first has no slug: the root comes first and once');
      continue;
    }
    if (!isLinkShape(link.slug)) say(`the slug ${link.slug} is not a link's shape`);
    if ((reservedSlugs as readonly string[]).includes(link.slug))
      say(`the slug ${link.slug} is reserved`);
    if (slugs.has(link.slug)) say(`the slug ${link.slug} comes twice`);
    slugs.add(link.slug);
    if (link.title !== null && !oneLine(link.title, LIMITS.linkTitleCharacters)) {
      say(`the title of ${link.slug} is not one trimmed line of 1 to 60 characters`);
    }
  }

  const placed = new Set<string>();
  for (const link of file.links) {
    const where = link.slug === null ? 'the root link' : `the link ${link.slug}`;
    if (link.elements.length > LIMITS.elementsPerPage) say(`${where} holds more than 250 elements`);
    if (new Set(link.elements).size !== link.elements.length)
      say(`${where} lists an element twice`);
    let behaviourSeen = false;
    for (const name of link.elements) {
      const element = file.elements[name];
      if (!element) {
        say(`${where} lists ${name}, which the file does not hold`);
        continue;
      }
      placed.add(name);
      const behaves = findRecord(element.element, element.version)?.behaviour !== false;
      if (behaviourSeen && !behaves) say(`${where} puts ${name} below an element with a behaviour`);
      if (behaves) behaviourSeen = true;
    }
  }
  if (names.length > LIMITS.elementsPerPage) say(`more than ${LIMITS.elementsPerPage} elements`);

  let total = 0;
  for (const name of names) {
    const element = file.elements[name];
    if (!element) continue;
    if (!placed.has(name)) say(`${name} is on no link`);
    const record = findRecord(element.element, element.version);
    if (!record) {
      say(`${name} is not in the library`);
      continue;
    }
    if ((element.kind as string) === 'with_visitors')
      say(`${name} is with_visitors, not available yet`);
    else if (!(record.kinds as readonly string[]).includes(element.kind)) {
      say(`${name} is ${element.kind}, which its record does not allow`);
    }
    if (element.shown !== undefined && element.shown !== false)
      say(`${name} has shown set to something but false`);
    const checked = checkSettings(element.element, element.version, element.settings);
    if (!checked.ok) {
      say(`${name}'s settings fail the library's check (${checked.problems.length} problems)`);
    }
    total += jsonbTextBytes(element.settings);
    for (const text of stringsIn(element.settings)) {
      const problem = addressProblem(text);
      if (problem) say(`${name} ${problem}`);
    }
  }
  if (total >= LIMITS.settingsTotalBytes) say('the settings total 512 KB or more');
  return problems;
}

/** The problems of a set of page files: each file's own, and a username used twice. */
export function pageSetProblems(files: readonly PageFile[]): string[] {
  const problems = files.flatMap(pageProblems);
  const seen = new Set<string>();
  for (const file of files) {
    if (seen.has(file.username)) problems.push(`${file.username}: two files have this username`);
    seen.add(file.username);
  }
  return problems;
}
