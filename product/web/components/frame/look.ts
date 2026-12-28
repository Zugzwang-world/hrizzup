import type { ElementRecord, Field } from '@hrizzup/shelf';

type Values = { readonly [name: string]: unknown };

/**
 * How an element is to look. A core one reads its look only from here, so it hears of what nobody has chosen too; a small one knows
 * its own.
 */
export function lookOf(record: Pick<ElementRecord, 'look' | 'small'>, chosen: Values): Values {
  if (record.small) return chosen;
  const standard = Object.entries(record.look).flatMap(([name, field]) =>
    'default' in field && field.default !== undefined ? [[name, field.default]] : [],
  );
  return { ...Object.fromEntries(standard), ...chosen };
}

/** What stands large on a core element: by where it comes from, or by what the field itself is called. */
const LARGE: ReadonlySet<string> = new Set(['name', 'title', 'song']);

/** What somebody put into a core element, in short. */
export type Holds = { name: string; pictures: string[]; words: string[] };

const PICTURES = 6;
const WORDS = 9;

/**
 * What a core element holds, for whoever sees the page before the element is there: on a small picture of the page, without scripts,
 * or as a machine that reads it. Its name is what its owner called it; then their photographs, or else the names of what is in it.
 */
export function holdsOf(record: Pick<ElementRecord, 'fill' | 'name'>, fill: Values): Holds {
  const pictures = new Set<string>();
  const words: string[] = [];
  const walk = (field: Field, value: unknown, item: boolean): boolean => {
    if (field.kind === 'list') {
      if (Array.isArray(value)) for (const one of value) walk(field.of, one, true);
    } else if (field.kind === 'group') {
      if (typeof value !== 'object' || value === null) return false;
      let said = false;
      for (const [name, one] of Object.entries(field.fields))
        said = walk(one, (value as Values)[name], item && !said) || said;
    } else if (typeof value !== 'string' || !value.trim()) return false;
    else if (field.kind === 'file') {
      if (field.of === 'picture') pictures.add(value);
    } else if (field.kind === 'text' && item) return words.push(value.trim()) > 0;
    // one name on each line
    else if (field.kind === 'long_text' && field.from === 'loves')
      words.push(...value.split('\n').map((line) => line.trim()));
    return false;
  };
  let name = '';
  for (const [at, field] of Object.entries(record.fill)) {
    const value = fill[at];
    const large = LARGE.has(field.from ?? '') || LARGE.has(at);
    if (field.kind === 'text' && large && typeof value === 'string') name ||= value.trim();
    else walk(field, value, false);
  }
  const said = words.filter(Boolean).slice(0, WORDS);
  return {
    // whoever gave it no name sees what is in it; only an empty one is called what the element is called
    name: name || (pictures.size + said.length > 0 ? '' : record.name),
    pictures: [...pictures].slice(0, PICTURES),
    words: said,
  };
}
