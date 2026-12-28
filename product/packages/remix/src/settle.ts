import { nameOf } from '@hrizzup/letters';
import { type ElementRecord, type Field, type Fields, fileId } from '@hrizzup/page';
import { at } from './apply.ts';
import { colourIn } from './colour.ts';
import type { Json, Page } from './page.ts';
import { isOwn } from './record.ts';

/** A value made to fit its field, or the plain sentence that says what is wrong with it. */
export type Settled = { readonly ok: Json } | { readonly no: string };
const no = (says: string): Settled => ({ no: says });

/** Counted as the page counts them. */
const letters = (text: string) => text.length;
/** Several lines as one. */
export const oneLine = (text: string): string =>
  text
    .split('\n')
    .map((one) => one.trim())
    .filter(Boolean)
    .join(' ');
/** Words as a person typed them: nothing that can't be seen, no more than two empty lines on end. */
export const clean = (text: string): string =>
  text
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    // biome-ignore lint/suspicious/noControlCharactersInRegex: taking them out is the point
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f\u2028\u2029\ufeff]/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

/** Only where a visitor may be led: a site, a mail, a call. `hrizzup.com/a` becomes a whole address. */
export function linkIn(text: string): string | undefined {
  const said = text.trim().slice(0, 2048);
  if (/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(said) || /^tel:\+?[\d\s().-]{4,24}$/i.test(said)) {
    return said;
  }
  if (/^[^\s@/:]+@[^\s@]+\.[a-z]{2,}$/i.test(said)) return `mailto:${said}`;
  const whole = /^[a-z][a-z0-9+.-]*:/i.test(said) ? said : `https://${said}`;
  try {
    const url = new URL(whole.replace(/^http:/i, 'https:'));
    if (url.protocol !== 'https:' || !url.hostname.includes('.') || url.username) return undefined;
    return url.href;
  } catch {
    return undefined;
  }
}

const named = (path: string) => (path ? `“${path}”` : 'It');
export const isFrom = (value: unknown): value is { $from: string; as?: string } =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as { $from?: unknown }).$from === 'string';

/**
 * Says whether a field may be filled from another place on the page: `lists/l_x1`, `name`, `facts/phone`. Gives the sentence
 * that says why not. Without one, nothing may: an element's settings are values, never pointers.
 */
export type Sources = (
  value: { readonly $from: string; readonly as?: string },
  field: Field,
  path: string,
) => string | undefined;

/**
 * What may be poured into what: the place is there, it holds the right kind of thing, and a list comes through a recipe.
 * `grown`: what is joined already may have become longer since, which is told but breaks nothing.
 */
export function sourcesOf(page: Page, record: ElementRecord, grown = false): Sources {
  return ({ $from, as }, field, path) => {
    const whence = `${named(path)} points at “${$from.slice(0, 40)}”`;
    if (
      !/^(name|line|facts\/[a-z]+(\/[\w-]+){0,3}|lists\/l_\w+(\/items\/[\w-]+\/[a-z]+)?)$/i.test(
        $from,
      )
    ) {
      return `${whence}, which isn’t a place on the page.`;
    }
    const there = at(page, $from);
    if (there === undefined) return `${whence}, and there is nothing.`;
    if ($from.startsWith('lists/') && !$from.includes('/items/')) {
      const fits =
        (isOwn(record, 'list') && path === 'items' && as === 'own') ||
        record.recipes?.some((one) => one.takes === 'list' && one.to === path && one.as === as);
      return fits
        ? undefined
        : `${named(path)} can’t be filled from a list like that. Use "pour" and leave "as" out.`;
    }
    if (as !== undefined) return `“as” belongs to a list.`;
    if (field.kind === 'list') {
      return $from === 'facts/links' && isOwn(record, 'links') && path === 'links'
        ? undefined
        : `${whence}, and takes a list.`;
    }
    const got =
      Array.isArray(there) || (typeof there === 'object' && there !== null)
        ? { no: '' }
        : settle(
            grown && (field.kind === 'text' || field.kind === 'long_text')
              ? { ...field, max: LONGEST }
              : field,
            there,
            path,
          );
    if ('no' in got) return `${whence}, which doesn’t fit: ${got.no || 'that isn’t one value.'}`;
    // it is shown as it stands there, so it has to stand there as it may be shown
    return field.kind === 'link' && got.ok !== there
      ? `${whence}, which isn’t a whole address.`
      : undefined;
  };
}

const LONGEST = 20_000;

export function settle(field: Field, value: unknown, path = '', from?: Sources): Settled {
  if (isFrom(value)) {
    const why = from ? from(value, field, path) : `${named(path)} takes a value of its own.`;
    if (why) return no(why);
    return {
      ok: value.as === undefined ? { $from: value.$from } : { $from: value.$from, as: value.as },
    };
  }
  switch (field.kind) {
    case 'text':
    case 'long_text': {
      if (typeof value !== 'string' && typeof value !== 'number')
        return no(`${named(path)} takes words.`);
      const most = field.max ?? 200;
      if (String(value).length > LONGEST)
        return no(`${named(path)} takes at most ${most} letters.`);
      const words = clean(String(value));
      const text = field.kind === 'text' ? oneLine(words) : words;
      return letters(text) > most
        ? no(`${named(path)} takes at most ${most} letters. These are ${letters(text)}.`)
        : { ok: text };
    }
    case 'number': {
      const n = typeof value === 'string' && value.trim() ? Number(value) : value;
      if (typeof n !== 'number' || !Number.isFinite(n)) return no(`${named(path)} takes a number.`);
      const { min = -1e9, max = 1e9 } = field;
      return { ok: Math.min(max, Math.max(min, n)) };
    }
    case 'boolean':
      if (typeof value === 'boolean') return { ok: value };
      if (value === 'true' || value === 'yes') return { ok: true };
      if (value === 'false' || value === 'no') return { ok: false };
      return no(`${named(path)} is true or false.`);
    case 'date':
      return typeof value === 'string' &&
        /^\d{4}-\d\d-\d\d$/.test(value) &&
        !Number.isNaN(Date.parse(value))
        ? { ok: value }
        : no(`${named(path)} takes a day like 2026-12-28.`);
    case 'link': {
      const link = typeof value === 'string' ? linkIn(value) : undefined;
      return link
        ? { ok: link }
        : no(`${named(path)} takes an address that begins with https://, mailto: or tel:.`);
    }
    case 'colour': {
      const colour = colourIn(value);
      return colour ? { ok: colour } : no(`${named(path)} takes a colour like #c8402a.`);
    }
    case 'choice': {
      const options = field.options ?? [];
      const asked =
        typeof value === 'string' || typeof value === 'number'
          ? String(value).trim().toLowerCase()
          : undefined;
      const one = options.find(
        (o) => String(o.name).toLowerCase() === asked || o.label.toLowerCase() === asked,
      );
      return one
        ? { ok: one.name }
        : no(`${named(path)} is one of: ${options.map((o) => o.name).join(', ')}.`);
    }
    case 'file':
      return fileId.safeParse(value).success
        ? { ok: value as string }
        : no(`${named(path)} takes one of the person’s own files, like f_…. Ask them for it.`);
    case 'list': {
      if (!Array.isArray(value)) return no(`${named(path)} takes a list.`);
      const most = field.max ?? 60;
      if (value.length > most)
        return no(`${named(path)} takes at most ${most}. These are ${value.length}.`);
      const all: Json[] = [];
      const ids = new Set<string>();
      for (const [i, one] of value.entries()) {
        const got = settle(field.of as Field, one, `${path ? `${path}/` : ''}${i + 1}`, from);
        if ('no' in got) return got;
        if (!got.ok || typeof got.ok !== 'object' || Array.isArray(got.ok)) {
          all.push(got.ok);
          continue;
        }
        // every entry keeps its name for ever, since a link can hide it: a photo is known by its file, words by themselves
        const own = (one as { id?: unknown } | null)?.id;
        const whole = got.ok as Record<string, Json>;
        const file = Object.values(whole).find((v) => typeof v === 'string' && v.startsWith('f_'));
        let id =
          typeof own === 'string' && /^\w[\w-]{0,23}$/.test(own)
            ? own
            : `i${nameOf(typeof file === 'string' ? file : JSON.stringify(whole)).slice(1, 8)}`;
        for (let n = 2; ids.has(id); n++) id = `${id.replace(/-\d+$/, '').slice(0, 20)}-${n}`;
        ids.add(id);
        all.push({ id, ...whole });
      }
      return { ok: all };
    }
    case 'group':
      return settleAll(field.fields ?? {}, value, path, from);
    default:
      // a document or something newer than this code: the page's own check says whether it may be
      return { ok: value as Json };
  }
}

/** Every named value of a group, each against its own field. A name the thing doesn't know is told, with those it does. */
export function settleAll(fields: Fields, values: unknown, path = '', from?: Sources): Settled {
  if (typeof values !== 'object' || values === null || Array.isArray(values)) {
    return no(`${named(path)} takes named values: ${Object.keys(fields).join(', ')}.`);
  }
  const all: Record<string, Json> = {};
  for (const [name, value] of Object.entries(values)) {
    if (value === undefined || value === null || name === 'id') continue;
    const field = Object.hasOwn(fields, name) ? fields[name] : undefined;
    if (!field) {
      const known = Object.keys(fields);
      return no(
        `There is no “${name.slice(0, 40)}”${path ? ` in “${path}”` : ' here'}. ${known.length ? `There is: ${known.join(', ')}.` : 'It takes nothing.'}`,
      );
    }
    const got = settle(field, value, path ? `${path}/${name}` : name, from);
    if ('no' in got) return got;
    all[name] = got.ok;
  }
  return { ok: all };
}

/** The field a path leads to: `words/slate`, `pictures/p1/says`. */
export function fieldAt(fields: Fields, path: string): Field | undefined {
  let here: Field = { kind: 'group', fields };
  for (const name of path.split('/')) {
    if (here.kind === 'list') here = here.of as Field;
    else if (here.kind === 'group' && here.fields && Object.hasOwn(here.fields, name)) {
      here = here.fields[name] as Field;
    } else return undefined;
  }
  return here;
}

/** The first field somebody means by "its words": what its record reads out first, or the first that takes words. */
export function firstWords(fields: Fields, about: readonly string[]): string | undefined {
  const said = about
    .filter((path) => path.startsWith('fill.') && !path.includes('*'))
    .map((path) => path.slice(5).replaceAll('.', '/'))
    .find((path) => ['text', 'long_text'].includes(fieldAt(fields, path)?.kind ?? ''));
  if (said) return said;
  const seek = (here: Fields, before: string): string | undefined => {
    for (const [name, field] of Object.entries(here)) {
      if (field.kind === 'text' || field.kind === 'long_text') return before + name;
      const deep =
        field.kind === 'group' && field.fields
          ? seek(field.fields, `${before}${name}/`)
          : undefined;
      if (deep) return deep;
    }
    return undefined;
  };
  return seek(fields, '');
}
