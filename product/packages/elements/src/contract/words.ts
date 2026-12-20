import type { ElementRecord, Field } from './types.ts';

/**
 * The words of an element: the text its slots put on the page, read in reading order for the plain-text form
 * (design, section 6.2 rule 9). A record's `words` are paths: `name`, `facts[].value`, `interests[]`,
 * `boxes[].links[].label`, `jokes.full_moon`. Paths that share a list are read item by item, at the place the
 * first of them stands (`facts[].label` and `facts[].value` give each fact's label then its value, not all the
 * labels first). Empty text, which the view leaves out, gives no word; an address a view shows as text (an
 * email) gives the address without `mailto:`.
 */

type Segment = { readonly name: string; readonly list: boolean };

function segmentsOf(path: string): Segment[] {
  return path
    .split('.')
    .map((part) =>
      part.endsWith('[]') ? { name: part.slice(0, -2), list: true } : { name: part, list: false },
    );
}

/** The field a word path ends at, or `null` when it names no field, or one that isn't text-like. */
export function wordField(record: ElementRecord, path: string): Field | null {
  let field: Field | undefined;
  for (const [index, segment] of segmentsOf(path).entries()) {
    if (index === 0) {
      field = Object.hasOwn(record.slots, segment.name) ? record.slots[segment.name] : undefined;
    } else {
      field =
        field?.kind === 'group' && Object.hasOwn(field.fields, segment.name)
          ? field.fields[segment.name]
          : undefined;
    }
    if (!field) return null;
    if (segment.list) {
      if (field.kind !== 'list') return null;
      field = field.of;
    }
  }
  if (!field) return null;
  const textLike = ['text', 'long_text', 'date', 'link', 'profile_link'];
  return textLike.includes(field.kind) ? field : null;
}

type Node = {
  readonly name: string;
  readonly list: boolean;
  readonly children: Node[];
  readonly path: string;
};

function treeOf(paths: readonly string[]): Node[] {
  const roots: Node[] = [];
  for (const path of paths) {
    let level = roots;
    let walked = '';
    for (const segment of segmentsOf(path)) {
      walked += `${walked === '' ? '' : '.'}${segment.name}${segment.list ? '[]' : ''}`;
      let node = level.find((item) => item.name === segment.name && item.list === segment.list);
      if (!node) {
        node = { name: segment.name, list: segment.list, children: [], path: walked };
        level.push(node);
      }
      level = node.children;
    }
  }
  return roots;
}

/** The words the slots hold, in reading order (see the top of this file). */
export function wordsOf(
  record: ElementRecord,
  slots: { readonly [name: string]: unknown },
): string[] {
  const words: string[] = [];
  const push = (node: Node, value: unknown): void => {
    if (typeof value !== 'string' || value === '') return;
    const kind = wordField(record, node.path)?.kind;
    words.push(
      kind === 'link' && value.startsWith('mailto:') ? value.slice('mailto:'.length) : value,
    );
  };
  const visit = (nodes: readonly Node[], from: unknown): void => {
    if (typeof from !== 'object' || from === null) return;
    for (const node of nodes) {
      if (!Object.hasOwn(from, node.name)) continue;
      const value = (from as { [name: string]: unknown })[node.name];
      const items = node.list ? (Array.isArray(value) ? value : []) : [value];
      for (const item of items) {
        if (node.children.length === 0) push(node, item);
        else visit(node.children, item);
      }
    }
  };
  visit(treeOf(record.words), slots);
  return words;
}
