/**
 * Test helpers for reading markup as a tree: parse a fragment, find the kit's element root, and normalise a
 * subtree so the kit's markup and a view's compare like with like (design, section 16, T28's normalisation).
 * Needs a DOM: the test files that import it say `// @vitest-environment happy-dom`.
 */

/** Elements that sit in a line of text: a space between two of them (or text) is part of the text. */
const INLINE = new Set(
  'a abbr b br button code em i img input kbd label mark q s small span strong sub sup svg time u var wbr select textarea'.split(
    ' ',
  ),
);
/** Attributes whose value is an ID, or a list of them. */
const ID_LISTS = ['for', 'aria-labelledby', 'aria-describedby', 'aria-controls'];

/** A document fragment's top-level elements, parsed as the body of a page. */
export function parseFragment(html: string): Element[] {
  const doc = new DOMParser().parseFromString(`<!doctype html><body>${html}</body>`, 'text/html');
  return [...doc.body.children];
}

/** The kit's element root: the first element between `ik:start` and `ik:end` whose class list holds `ik-<slug>`. */
export function kitRoot(indexHtml: string, slug: string): Element {
  const between = /<!--\s*ik:start\s*-->([\s\S]*?)<!--\s*ik:end\s*-->/.exec(indexHtml)?.[1] ?? '';
  const holder = new DOMParser().parseFromString(
    `<!doctype html><body>${between}</body>`,
    'text/html',
  );
  const found = holder.body.querySelector(`.ik-${slug}`);
  if (!found) throw new Error(`the kit's index.html holds no .ik-${slug} between its markers`);
  return found;
}

type Options = {
  /** Attributes left out of both sides (the kit's demo state, and what our views never write). */
  readonly drop?: (element: Element, name: string, value: string) => boolean;
};

/** The default rules of T28: no `xmlns`, no `aria-current`, no kit placeholder `href="#"`, no `rel`. */
export const dropDemo: NonNullable<Options['drop']> = (_element, name, value) =>
  name === 'xmlns' ||
  name === 'aria-current' ||
  name === 'rel' ||
  (name === 'href' && value === '#');

/** Every ID in document order, renamed `id1`, `id2`, ... */
function idNames(root: Element): Map<string, string> {
  const names = new Map<string, string>();
  for (const element of [root, ...root.querySelectorAll('*')]) {
    const id = element.getAttribute('id');
    if (id !== null && !names.has(id)) names.set(id, `id${names.size + 1}`);
  }
  return names;
}

/** A value with every reference to an ID rewritten (`#id`, `url(#id)`). */
function rewrite(value: string, names: Map<string, string>): string {
  return value.replace(/#([^\s)"']+)/g, (whole, id: string) =>
    names.has(id) ? `#${names.get(id)}` : whole,
  );
}

/**
 * The element's subtree as indented text: comments left out, classes as a sorted set, attributes as a sorted
 * list, IDs renamed by first appearance with every reference rewritten, runs of white space as one space, and
 * a white-space-only text kept only between two inline elements or texts.
 */
export function normalised(root: Element, options: Options = {}): string {
  const drop = options.drop ?? dropDemo;
  const names = idNames(root);
  const lines: string[] = [];

  const walk = (element: Element, depth: number) => {
    const pad = '  '.repeat(depth);
    const attributes = [...element.attributes]
      .filter((attribute) => !drop(element, attribute.name, attribute.value))
      .map((attribute) => {
        const name = attribute.name;
        const value = attribute.value;
        if (name === 'class')
          return ['class', [...new Set(value.split(/\s+/).filter(Boolean))].sort().join(' ')];
        if (name === 'id') return [name, names.get(value) ?? value];
        if (ID_LISTS.includes(name)) {
          return [
            name,
            value
              .split(/\s+/)
              .map((id) => names.get(id) ?? id)
              .join(' '),
          ];
        }
        return [name, rewrite(value, names)];
      })
      .sort(([a], [b]) => (a === b ? 0 : (a as string) < (b as string) ? -1 : 1));
    lines.push(
      `${pad}<${element.tagName.toLowerCase()}${attributes.map(([name, value]) => ` ${name}=${JSON.stringify(value)}`).join('')}>`,
    );

    // Text and elements only, adjacent texts joined.
    const kids: (string | Element)[] = [];
    for (const node of element.childNodes) {
      if (node.nodeType === 1) kids.push(node as Element);
      else if (node.nodeType === 3) {
        const text = (node.textContent ?? '').replace(/\s+/g, ' ');
        const last = kids[kids.length - 1];
        if (typeof last === 'string') kids[kids.length - 1] = last + text;
        else kids.push(text);
      }
    }
    const inline = (kid: string | Element | undefined) =>
      kid !== undefined &&
      (typeof kid === 'string' ? kid.trim() !== '' : INLINE.has(kid.tagName.toLowerCase()));
    kids.forEach((kid, index) => {
      if (typeof kid !== 'string') {
        walk(kid, depth + 1);
        return;
      }
      let text = kid;
      if (text.trim() === '') {
        text = inline(kids[index - 1]) && inline(kids[index + 1]) ? ' ' : '';
      } else {
        if (index === 0) text = text.trimStart();
        if (index === kids.length - 1) text = text.trimEnd();
      }
      if (text !== '') lines.push(`${pad}  ${JSON.stringify(text)}`);
    });
  };
  walk(root, 0);
  return lines.join('\n');
}
