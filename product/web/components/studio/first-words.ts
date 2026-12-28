import type { Json, Op, Page, Thing } from '@hrizzup/page';
import { embedAt } from '@hrizzup/shelf';
import { asLink } from './links.ts';
import type { Field, Fields, Rec } from './records.ts';
import { look, safe } from './source.ts';

/**
 * What an element shows before anybody has written anything: words of its own, as an example. They stand in its file, in a block of
 * plain data (`#theirs`), and nowhere in the page. Whoever changes the element sees them in its fields and changes what stands there,
 * instead of answering questions about something they can't see.
 */
type Group = { [key: string]: Json };
const isGroup = (value: unknown): value is Group =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** A picture or a sound that lies beside the element in its own folder. */
export const isItsOwn = (value: string): boolean =>
  /^(?:pic|snd)\/[A-Za-z0-9][A-Za-z0-9._-]*$/.test(value);

const plain = (value: unknown): unknown =>
  isGroup(value) ? (value.say ?? value.name ?? value.to ?? value.file) : value;

/**
 * An example's line keeps its name: by it the element knows its own line again, with whatever it has beside the words. One without
 * a name is called by its place, so that it is still known as an example the next time the page is opened.
 */
const nameOf = (one: unknown, at: number, taken: ReadonlySet<string>): string => {
  const id = isGroup(one) ? one.id : undefined;
  const good = typeof id === 'string' && /^[\w-]{1,24}$/.test(id) && !taken.has(id);
  return good ? id : `example-${at + 1}`;
};

/** One value as its field would hold it. What doesn't fit, or says nothing, is left out. */
function read(field: Field, value: unknown): Json | undefined {
  if (field.kind === 'group') {
    if (!isGroup(value)) return undefined;
    const all = readAll(field.fields, value);
    return Object.keys(all).length > 0 ? all : undefined;
  }
  if (field.kind === 'list') {
    if (!Array.isArray(value)) return undefined;
    const names = new Set<string>();
    const lines = value.slice(0, field.max).flatMap((one, at): Json[] => {
      const line = read(field.of, one);
      if (line === undefined) return [];
      if (!isGroup(line)) return [line];
      const id = nameOf(one, at, names);
      names.add(id);
      return [{ ...line, id }];
    });
    return lines.length > 0 ? lines : undefined;
  }
  const one = plain(value);
  switch (field.kind) {
    case 'text':
    case 'long_text': {
      const said = typeof one === 'number' ? String(one) : one;
      // A field of one line swallows the end of a line; the element breaks its lines itself.
      const text =
        field.kind === 'text' && typeof said === 'string' ? said.replace(/\s*\n\s*/g, ' ') : said;
      return typeof text === 'string' && text ? text.slice(0, field.max) : undefined;
    }
    case 'number':
      // An example may go further than its field lets anybody go.
      return typeof one === 'number' && one >= (field.min ?? one) && one <= (field.max ?? one)
        ? one
        : undefined;
    case 'boolean':
      return typeof one === 'boolean' ? one : undefined;
    case 'choice':
      return field.options.find((it) => it.name === one)?.name;
    case 'date':
      return typeof one === 'string' && one && !Number.isNaN(Date.parse(one)) ? one : undefined;
    case 'link':
      return typeof one === 'string' && one !== '#' ? asLink(one) || undefined : undefined;
    case 'file':
      return typeof one === 'string' && isItsOwn(one) ? one : undefined;
    default:
      return undefined;
  }
}

function readAll(fields: Fields, value: Group): Group {
  const all: Group = {};
  for (const [key, field] of Object.entries(fields)) {
    const one = read(field, value[key]);
    if (one !== undefined) all[key] = one;
  }
  return all;
}

const BLOCK = /<script type="application\/json" id="theirs">([\s\S]*?)<\/script>/;

/** Reads the example out of an element's file. An element that has none begins empty and says so itself. */
export function firstOf(file: string, fields: Fields): Group {
  const block = BLOCK.exec(file)?.[1];
  if (!block) return {};
  try {
    const value: unknown = JSON.parse(block);
    return isGroup(value) ? readAll(fields, value) : {};
  } catch {
    return {};
  }
}

/** Whether something of the example still stands there: what nobody has written, or a line of a list that nobody has changed. */
export function isStillThere(first: Json | undefined, now: Json | undefined): boolean {
  if (first === undefined) return false;
  if (now === undefined) return true;
  if (Array.isArray(first)) return Array.isArray(now) && now.some((one) => isLineOf(first, one));
  if (!isGroup(first) || !isGroup(now)) return false;
  return Object.entries(first).some(([key, one]) => isStillThere(one, (now as Group)[key]));
}

/** Whether a line of a list is one of the example's, as it was. Its keys can stand in another order after a journey to the server. */
export const isLineOf = (first: Json | undefined, line: Json): boolean =>
  isGroup(line) &&
  Array.isArray(first) &&
  first.some((one) => isGroup(one) && one.id === line.id && same(one, line));
const same = (one: Group, other: Group): boolean =>
  Object.keys(one).length === Object.keys(other).length &&
  Object.entries(one).every(([key, value]) => {
    const beside = other[key];
    return isGroup(value) && isGroup(beside)
      ? same(value, beside)
      : JSON.stringify(value) === JSON.stringify(beside);
  });

const held = new Map<string, Promise<Group>>();

/** Asked once for each kind of element: the browser has its file already, since the element stands on the page. */
export function fetchFirst(record: Rec): Promise<Group> {
  const key = `${record.key}@${record.version}`;
  const asked = held.get(key);
  if (asked) return asked;
  const asks = fetch(embedAt(record.key, record.version, record.front?.file ?? 'index.html'))
    .then((answer) => (answer.ok ? answer.text() : Promise.reject(new Error('not here'))))
    .then((file) => firstOf(file, record.fill));
  held.set(key, asks);
  asks.catch(() => held.delete(key));
  return asks;
}

/**
 * The steps that a change of an example needs before it: the first word somebody writes finds the group it stands in, and the first
 * line they change finds the other lines beside it.
 */
export function grounded(page: Page, thing: Thing, first: Group, ops: readonly Op[]): Op[] {
  const root = `things/${thing.id}/fill/`;
  const now = page.things.find((one) => one.id === thing.id);
  const made = new Map<string, Json>();
  const out: Op[] = [];
  for (const op of ops) {
    const at = 'at' in op ? op.at : 'in' in op ? op.in : '';
    if (at?.startsWith(root) && now) {
      const parts = at.slice(root.length).split('/').map(plainPart);
      // What a list's own steps speak of is the list itself; everything else stands in the group above it.
      const deep = 'in' in op ? parts.length : parts.length - 1;
      for (let i = 1; i <= deep; i += 1) {
        const above = parts.slice(0, i);
        const path = root + above.map(safe).join('/');
        if (made.has(path) || look(now.fill as Json, above) !== undefined) continue;
        const example = look(first, above);
        // Its lines are named by their own ids and come along with it.
        if (Array.isArray(example)) {
          made.set(path, example);
          out.push({ do: 'set', at: path, to: example });
          break;
        }
        if (Array.isArray(look(first, above.slice(0, -1)))) break;
        const to: Json = 'in' in op && i === deep ? [] : {};
        made.set(path, to);
        out.push({ do: 'set', at: path, to });
      }
    }
    out.push(op);
  }
  return out;
}

const plainPart = (part: string) => part.replace(/~1/g, '/').replace(/~0/g, '~');
