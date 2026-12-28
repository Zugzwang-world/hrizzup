import { flatSchema } from '@hrizzup/remix/vocabulary';

/**
 * The moves as one flat object with a single type everywhere. Some apps drop or refuse a field without a type, an object without
 * named fields, or a choice between shapes (docs/design/ai-door.md, fact 5). Written from lane D's vocabulary, so the two never differ;
 * `unflat` turns what comes back into what the vocabulary reads.
 */
export type Schema = {
  type: 'string' | 'number' | 'integer' | 'boolean' | 'array' | 'object';
  description?: string;
  enum?: readonly string[];
  items?: Schema;
  properties?: { [name: string]: Schema };
  required?: readonly string[];
  minItems?: number;
  maxItems?: number;
  maxLength?: number;
  minimum?: number;
  maximum?: number;
};

const words = (description?: string): Schema => ({
  type: 'string',
  ...(description ? { description } : {}),
});
const pairs = (description: string): Schema => ({
  type: 'array',
  description,
  items: { type: 'object', properties: { field: words(), to: words() }, required: ['field', 'to'] },
});
const entry: { [name: string]: Schema } = {
  name: words(),
  note: words(),
  price: words(),
  when: words(),
  count: { type: 'number' },
  picture: words('f_…'),
  link: words(),
  off: { type: 'boolean', description: 'true: sold out, or not now' },
};

export function moveShape(): Schema {
  const { properties, required } = flatSchema() as unknown as {
    properties: { [name: string]: Schema };
    required: string[];
  };
  const says = (name: string) => properties[name]?.description;
  const given: { [name: string]: Schema } = {
    ...properties,
    do: {
      type: 'string',
      enum: [...(properties.do?.enum ?? []), 'idea'],
      description: `${says('do')}. idea: Does one of the ideas that the tool ideas gave you`,
    },
    fill: pairs(
      '(put, own, swap) Its words, pictures and lists, by the names in its record: {"field":"words/title","to":"Open late"}. A list or a group as JSON text',
    ),
    look: pairs('(put, own, swap) Its own settings, by the names in its record'),
    set: pairs('(look) A thing’s own settings, by the names in its record'),
    what: words(`${says('what')} | (idea) the idea’s name`),
    to: words(`${says('to')} | (idea) the person’s own answer, if the idea asks for one`),
    add: {
      type: 'array',
      ...(says('add') ? { description: says('add') } : {}),
      items: { type: 'object', properties: entry },
    },
    change: {
      type: 'array',
      ...(says('change') ? { description: says('change') } : {}),
      items: {
        type: 'object',
        properties: { on: words('Which entry: its id or its name'), ...entry },
        required: ['on'],
      },
    },
  };
  for (const name of ['on', 'where', 'from', 'text', 'said', 'name', 'ground']) {
    given[name] = words(says(name));
  }
  return { type: 'object', properties: given, required };
}

const isObject = (one: unknown): one is Record<string, unknown> =>
  typeof one === 'object' && one !== null && !Array.isArray(one);

/** Text that is a list or a group written as JSON is read as one. `[closed]` is only words. */
function unwrap(said: unknown): unknown {
  if (typeof said !== 'string' || !/^\s*[[{]/.test(said)) return said;
  try {
    return JSON.parse(said);
  } catch {
    return said;
  }
}

/** `[{field: "words/title", to: "Late"}]` as `{words: {title: "Late"}}`. */
function named(list: unknown): unknown {
  if (!Array.isArray(list)) return unwrap(list);
  const all: Record<string, unknown> = {};
  for (const one of list) {
    if (!isObject(one) || typeof one.field !== 'string') return list;
    const parts = one.field.split('/').filter(Boolean);
    const last = parts.pop();
    if (last === undefined || [...parts, last].some((part) => part === '__proto__')) continue;
    let here = all;
    for (const part of parts) {
      const next = here[part];
      here = here[part] = isObject(next) ? next : {};
    }
    here[last] = unwrap(one.to);
  }
  return all;
}

export function unflat(move: unknown): unknown {
  if (!isObject(move)) return move;
  const out = { ...move };
  for (const name of ['fill', 'look', 'set']) {
    if (name in out) out[name] = named(out[name]);
  }
  if ('to' in out) out.to = unwrap(out.to);
  // Lists that some apps hand over as text.
  for (const name of ['add', 'change', 'drop', 'order', 'with', 'colours', 'lines']) {
    if (name in out) out[name] = unwrap(out[name]);
  }
  return out;
}
