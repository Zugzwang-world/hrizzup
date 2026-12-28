/**
 * A drawing is a small tree of SVG parts, as plain data. The website turns it into React elements and the photographer into
 * text, so nothing here ever writes markup by hand, and a person's words can only ever arrive as text.
 */
export type Part = {
  readonly tag: string;
  readonly set: Readonly<Record<string, string | number>>;
  readonly in: readonly (Part | string)[];
};

export function part(
  tag: string,
  set: Record<string, string | number | undefined> = {},
  ...inside: readonly (Part | string | false | null | undefined)[]
): Part {
  const clean: Record<string, string | number> = {};
  for (const [name, value] of Object.entries(set)) {
    if (value === undefined || value === '') continue;
    clean[name] = typeof value === 'number' ? round(value) : value;
  }
  return { tag, set: clean, in: inside.filter((one) => one !== false && one != null) };
}

/** Two digits are finer than any screen at the sizes titles have. */
export function round(value: number): number {
  return Math.round(value * 100) / 100;
}

const ESCAPED: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
};
const escaped = (text: string) => text.replace(/[&<>"]/g, (one) => ESCAPED[one] as string);

/** The drawing as SVG text, for a file or a picture. */
export function toText(one: Part | string): string {
  if (typeof one === 'string') return escaped(one);
  const set = Object.entries(one.set)
    .map(([name, value]) => ` ${name}="${escaped(String(value))}"`)
    .join('');
  const inside = one.in.map(toText).join('');
  return inside ? `<${one.tag}${set}>${inside}</${one.tag}>` : `<${one.tag}${set}/>`;
}
