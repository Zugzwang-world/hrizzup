import { readFileSync } from 'node:fs';
import type { BrowserContext, Page } from '@playwright/test';

/**
 * What the elements' browser tests share (docs/design/elements.md, section 16, T33 to T41): waiting for the
 * scripts, serving the kit's own page from the committed copy, reading an element's computed styles, and finding
 * what sticks out of its host.
 */

/** The committed copies of the kit's files (`product/packages/elements/kit/`). */
const KIT = new URL('../../../packages/elements/kit/', import.meta.url);

/** One of the kit's files for an element version, as committed. */
export function kitFile(key: string, version: number, name: string): string {
  return readFileSync(new URL(`${key}/v${version}/${name}`, KIT), 'utf8');
}

/**
 * Waits until every element with a script says it is ready (`data-ik-ready`), the way the Screen check does
 * after the fonts, and answers the ones that failed. A page with no script has nothing to wait for.
 */
export async function behavioursReady(page: Page, timeout = 30_000): Promise<string[]> {
  await page.waitForFunction(
    () =>
      [...document.querySelectorAll('.ik-host[data-ik-behaviour]')].every((host) =>
        host.hasAttribute('data-ik-ready'),
      ),
    undefined,
    { timeout },
  );
  return page.evaluate(() =>
    [...document.querySelectorAll('.ik-host[data-ik-ready="failed"]')].map(
      (host) => `${host.getAttribute('data-ik')} (${host.getAttribute('data-ik-instance')})`,
    ),
  );
}

/** Where the kit's own page is served from: an address that never resolves, so nothing else is ever loaded. */
export const KIT_ADDRESS = 'https://kit.invalid/';

const KIT_FILES: { [path: string]: { name: string; type: string } } = {
  '/': { name: 'index.html', type: 'text/html; charset=utf-8' },
  '/index.html': { name: 'index.html', type: 'text/html; charset=utf-8' },
  '/style.css': { name: 'style.css', type: 'text/css; charset=utf-8' },
  '/script.js': { name: 'script.js', type: 'text/javascript; charset=utf-8' },
};

/** Serves the kit's own page for an element version, from the committed copy, at `KIT_ADDRESS`. */
export async function serveKit(context: BrowserContext, key: string, version: number) {
  await context.route(`${KIT_ADDRESS}**`, async (route) => {
    const file = KIT_FILES[new URL(route.request().url()).pathname];
    if (!file) return route.fulfill({ status: 404, body: 'not found' });
    return route.fulfill({
      status: 200,
      contentType: file.type,
      body: kitFile(key, version, file.name),
    });
  });
}

/** The values T35 compares, node by node (design, section 16). */
export const COMPARED = [
  'color',
  'background-color',
  'background-image',
  'font-family',
  'font-size',
  'font-style',
  'font-weight',
  'letter-spacing',
  'line-height',
  'text-transform',
  'text-decoration-line',
  'text-underline-offset',
  'text-align',
  'white-space',
  'list-style-type',
  'display',
  'box-sizing',
  'visibility',
  'opacity',
  'border-top-style',
  'border-top-width',
  'border-top-color',
  'border-right-style',
  'border-right-width',
  'border-right-color',
  'border-bottom-style',
  'border-bottom-width',
  'border-bottom-color',
  'border-left-style',
  'border-left-width',
  'border-left-color',
  'border-top-left-radius',
  'border-top-right-radius',
  'border-bottom-right-radius',
  'border-bottom-left-radius',
  'box-shadow',
  'text-shadow',
  'fill',
  'stroke',
  'stroke-width',
  'content',
] as const;

/** What a focused element is also compared on. */
export const OUTLINE = [
  'outline-style',
  'outline-width',
  'outline-color',
  'outline-offset',
] as const;

/** One element (or its `::before` or `::after`) as T35 reads it. */
export type NodeStyles = {
  /** The element's tag, classes and place, for a failure's message. */
  label: string;
  tag: string;
  styles: { [property: string]: string };
  /** An SVG shape's bounding box: x, y, width, height. */
  box: [number, number, number, number] | null;
};

/**
 * Every element under (and including) the root, in order, each with its `::before` and `::after`, read with
 * `COMPARED`'s properties and every SVG shape's bounding box. The root is found by `selector` in the page.
 */
export function readTree(page: Page, selector: string): Promise<NodeStyles[]> {
  return page.evaluate(
    ({ selector, properties }) => {
      const root = document.querySelector(selector);
      if (!root) throw new Error(`no root at ${selector}`);
      const out: NodeStyles[] = [];
      [root, ...root.querySelectorAll('*')].forEach((element, index) => {
        for (const pseudo of [null, '::before', '::after'] as const) {
          const computed = getComputedStyle(element, pseudo);
          const styles: { [property: string]: string } = {};
          for (const property of properties) styles[property] = computed.getPropertyValue(property);
          let box: NodeStyles['box'] = null;
          if (pseudo === null && element instanceof SVGGeometryElement) {
            const b = element.getBBox();
            box = [b.x, b.y, b.width, b.height];
          }
          const tag = element.tagName.toLowerCase();
          out.push({
            label: `${tag}${[...element.classList].map((name) => `.${name}`).join('')}${pseudo ?? ''} (node ${index})`,
            tag: `${tag}${pseudo ?? ''}`,
            styles,
            box,
          });
        }
      });
      return out;
    },
    { selector, properties: [...COMPARED] },
  );
}

/**
 * True for a `::before` or `::after` that draws nothing: its `content` is `none` or `normal` (or read as empty), so it makes no
 * box and none of its other values mean anything. An engine reports those values by whether a rule matched it, not by
 * what is drawn: WebKit gives the kit's own pseudo-element, which no rule reaches, the default `display: inline`, and
 * ours, which the site's own rules (Tailwind's preflight, `*, ::before, ::after`) and the host sheet reach, `display: block`
 * once its parent is a flex or grid container, though neither makes a box. A node that isn't a pseudo-element, and a
 * pseudo-element whose `content` wasn't read, always count as drawn, so nothing gets looser by a missing value.
 */
export function drawsNothing(node: NodeStyles): boolean {
  if (!node.tag.includes('::')) return false;
  const content = node.styles.content;
  return content === '' || content === 'none' || content === 'normal';
}

/**
 * What differs between two reads of the same element, as lines for a failure's message: a different number of
 * nodes, a different tag at a place, a value that isn't equal, a shape's box more than 0.1 apart. A `::before` or `::after`
 * is compared only when it draws a box on at least one side (`drawsNothing`); when only one side draws one, that is the
 * difference, and nothing else of it is compared.
 */
export function differences(
  kit: NodeStyles[],
  ours: NodeStyles[],
  properties: readonly string[] = COMPARED,
): string[] {
  const found: string[] = [];
  if (kit.length !== ours.length) {
    found.push(`the kit draws ${kit.length} nodes and we draw ${ours.length}`);
    return found;
  }
  kit.forEach((one, index) => {
    const other = ours[index] as NodeStyles;
    if (one.tag !== other.tag) {
      found.push(`node ${index}: the kit has ${one.tag} and we have ${other.tag}`);
      return;
    }
    const [kitNothing, ourNothing] = [drawsNothing(one), drawsNothing(other)];
    if (kitNothing !== ourNothing) {
      found.push(
        `${other.label}: only ${kitNothing ? 'we draw' : 'the kit draws'} a box (content: the kit ${JSON.stringify(one.styles.content)}, ours ${JSON.stringify(other.styles.content)})`,
      );
      return;
    }
    if (kitNothing) return;
    for (const property of properties) {
      if (one.styles[property] !== other.styles[property]) {
        found.push(
          `${other.label} ${property}: the kit ${JSON.stringify(one.styles[property])}, ours ${JSON.stringify(other.styles[property])}`,
        );
      }
    }
    const [a, b] = [one.box, other.box];
    if ((a === null) !== (b === null)) found.push(`${other.label}: only one draws a shape`);
    else if (a && b && a.some((value, at) => Math.abs(value - (b[at] as number)) > 0.1)) {
      found.push(`${other.label}: the shape's box differs (${a} against ${b})`);
    }
  });
  return found;
}

/** Input types WebKit draws as an editable date or time field, whose host input it never grants `:focus-visible` to. */
const WEBKIT_FIELD_TYPES: ReadonlySet<string> = new Set([
  'date',
  'time',
  'datetime-local',
  'month',
  'week',
]);

/**
 * Whether T35 requires a part to match `:focus-visible` after the test focuses it from the keyboard: always, bar one
 * engine rule. WebKit decides `:focus-visible` for a scripted `focus()` by `Element::isTextField()`, which is false for
 * the date, time, datetime-local, month and week inputs, so their host input never matches (WebKit bug 224967,
 * https://bugs.webkit.org/show_bug.cgi?id=224967; web-platform-tests `css/selectors/focus-visible-002.html`, whose
 * WebKit baseline expects those inputs to fail). The kit's own page does the same, so the exception holds for a part
 * only in WebKit, only for those five input types, and only with the other checks kept: the part must have focus, both
 * sides must agree on `:focus-visible`, and every compared property, the outline's included, must match. Every other
 * part, and every part in every other engine, must match `:focus-visible`.
 */
export function mustShowFocusVisible(
  browserName: string,
  tag: string,
  type: string | null,
): boolean {
  return !(
    browserName === 'webkit' &&
    tag === 'input' &&
    type !== null &&
    WEBKIT_FIELD_TYPES.has(type)
  );
}

/** The element at `index` among the elements of `tag` in the root (the root counted), read as T35 reads a node. */
export async function readFocused(page: Page, selector: string, tag: string, index: number) {
  // The keyboard's last word, so `:focus-visible` holds whichever engine's Tab skips links (Safari's does).
  await page.keyboard.press('Tab');
  const handle = await page.evaluateHandle(
    ({ selector, tag, index }) => {
      const root = document.querySelector(selector);
      return root
        ? [root, ...root.querySelectorAll('*')].filter((el) => el.localName === tag)[index]
        : null;
    },
    { selector, tag, index },
  );
  const element = handle.asElement();
  if (!element) throw new Error(`no ${tag} number ${index} in ${selector}`);
  await element.focus();
  const focusVisible = await element.evaluate((el) => el.matches(':focus-visible'));
  const focused = await element.evaluate((el) => el.matches(':focus'));
  const type = await element.evaluate((el) => (el instanceof HTMLInputElement ? el.type : null));
  const nodes = await element.evaluate(
    (el, properties) => {
      const out: NodeStyles[] = [];
      for (const pseudo of [null, '::before', '::after'] as const) {
        const computed = getComputedStyle(el, pseudo);
        const styles: { [property: string]: string } = {};
        for (const property of properties) styles[property] = computed.getPropertyValue(property);
        const name = `${el.localName}${[...el.classList].map((c) => `.${c}`).join('')}${pseudo ?? ''}`;
        out.push({
          label: `${name} (focused)`,
          tag: `${el.localName}${pseudo ?? ''}`,
          styles,
          box: null,
        });
      }
      return out;
    },
    [...COMPARED, ...OUTLINE],
  );
  await element.evaluate((el) => (el as HTMLElement).blur());
  return { focusVisible, focused, type, nodes };
}

/** What `readFocused` reads. */
export type FocusRead = Awaited<ReturnType<typeof readFocused>>;

/**
 * A part of an element's root that can take focus: its tag, its index among the root's elements of that tag, and its
 * chain, the tag and class list (in order) of it and of every element above it up to the root, joined with ` > `. Two
 * parts with the same chain are the same kind of part in the same variant of the same element.
 */
export type Focusable = { tag: string; index: number; chain: string };

/** Which elements of an element's root can take focus (the root counted), in document order. */
export function focusables(page: Page, selector: string): Promise<Focusable[]> {
  return page.evaluate((selector) => {
    const root = document.querySelector(selector);
    if (!root) return [];
    const all = [root, ...root.querySelectorAll('*')];
    return all
      .filter((el) =>
        el.matches(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]',
        ),
      )
      .map((el): Focusable => {
        const names: string[] = [];
        for (let at: Element | null = el; at; at = at === root ? null : at.parentElement) {
          names.push(`${at.localName}.${[...at.classList].sort().join('.')}`);
        }
        return {
          tag: el.localName,
          index: all.filter((other) => other.localName === el.localName).indexOf(el),
          chain: names.join(' > '),
        };
      });
  }, selector);
}

/** What moves: each node's (and pseudo-element's) `animation-name` and its transitions' durations and properties. */
export type Motion = { label: string; animation: string; durations: string; properties: string };

export function readMotion(page: Page, selector: string): Promise<Motion[]> {
  return page.evaluate((selector) => {
    const root = document.querySelector(selector);
    if (!root) throw new Error(`no root at ${selector}`);
    const out: { label: string; animation: string; durations: string; properties: string }[] = [];
    [root, ...root.querySelectorAll('*')].forEach((el, index) => {
      for (const pseudo of [null, '::before', '::after'] as const) {
        const computed = getComputedStyle(el, pseudo);
        out.push({
          label: `${el.localName}${[...el.classList].map((c) => `.${c}`).join('')}${pseudo ?? ''} (node ${index})`,
          animation: computed.getPropertyValue('animation-name'),
          durations: computed.getPropertyValue('transition-duration'),
          properties: computed.getPropertyValue('transition-property'),
        });
      }
    });
    return out;
  }, selector);
}

/** True when the node animates or transitions at all. */
export const moves = (motion: Motion): boolean =>
  motion.animation !== 'none' ||
  (motion.properties.trim() !== 'none' &&
    motion.durations.split(',').some((duration) => Number.parseFloat(duration) > 0));

/**
 * How T41 reads an element's boxes (design, section 16):
 *   - `laid out`: by layout, with `transform`, `rotate`, `scale` and `translate` switched off, so a photo's deliberate tilt
 *     isn't counted. Every box and every line of text must lie inside the host, and no element that clips sideways
 *     (`overflow-x: hidden` or `clip`) may hold more than its box shows.
 *   - `painted`: where the browser paints each box, transforms on (`getBoundingClientRect`), with animations and
 *     transitions switched off so only a static transform counts. Every box and every line of text must lie inside the
 *     host, or inside the nearest element between it and the host that clips (`overflow-x` not `visible`), which hides
 *     whatever of it swings out.
 */
export type Reading = 'laid out' | 'painted';

/** The sheet that switches an element's motion off, so only a static pose is read: T41's `painted` reading's, and T24's. */
export const MOTION_OFF_CSS =
  '.ik-host, .ik-host *, .ik-host *::before, .ik-host *::after { animation: none !important; transition: none !important; }';

/**
 * What of an element's copy lies outside its host's box (T41), at each width in `widths` (`null` is the host's own
 * width, as the page draws it; a number squeezes the host to a column that wide): a line for each failure, each line once
 * (24 at most), read as `reading` says. The page is put back as it was. An SVG's insides are left out (its own box is read).
 *   - Every element's box (both readings) and every non-empty text node's lines of text (`Range.getClientRects()`, as the
 *     Screen check's overlap test reads them, `layout.ts`) starts no more than a pixel left of its bound, and ends no more
 *     than a pixel right of it. The bound is the host's box, or, `painted`, the nearest clipping element's between it and
 *     the host (a text node's own element counts, as its `overflow` clips its text).
 *   - `laid out` also fails an element (the host included) whose `overflow-x` is `hidden` or `clip` and whose
 *     `scrollWidth` is more than a pixel past its `clientWidth`: text, or anything, cut off inside a box that itself fits
 *     (`layout.ts`'s "cuts off its content sideways").
 */
export function outsideItsHost(
  page: Page,
  instance: string,
  widths: readonly (number | null)[],
  reading: Reading,
): Promise<string[]> {
  return page.evaluate(
    async ({ instance, widths, painted, motionOff }) => {
      const TOLERANCE = 1;
      const host = document.querySelector<HTMLElement>(`.ik-host[data-ik-instance="${instance}"]`);
      if (!host) throw new Error(`no host for the ${instance} copy`);
      const off = document.createElement('style');
      off.textContent = painted
        ? motionOff
        : '.ik-host, .ik-host * { transform: none !important; translate: none !important; rotate: none !important; scale: none !important; }';
      document.head.append(off);

      const name = (el: Element) =>
        `${el.localName}${[...el.classList].map((className) => `.${className}`).join('')}`;
      const insideSvg = (el: Element) => el.closest('svg') !== null && el.localName !== 'svg';
      // The nearest element between `from` and the host (the host itself left out) that clips sideways, if any.
      const clipper = (from: Element | null): Element | null => {
        for (let at = from; at && at !== host; at = at.parentElement) {
          if (getComputedStyle(at).overflowX !== 'visible') return at;
        }
        return null;
      };
      const shown = (el: Element) => {
        const style = getComputedStyle(el);
        return style.visibility !== 'hidden' && style.opacity !== '0';
      };

      const found = new Set<string>();
      try {
        for (const width of widths) {
          host.style.width = width === null ? '' : `${width}px`;
          const box = host.getBoundingClientRect();
          const where = width === null ? `as drawn, ${Math.round(box.width)}px` : `${width}px`;
          const fail = (line: string) => found.add(`host ${where} wide: ${line}`);
          const at = (r: { left: number; right: number }, origin: DOMRect) =>
            `${Math.round(r.left - origin.left)} to ${Math.round(r.right - origin.left)}px`;
          // Whether `r` lies in its bound (the nearest clipping element's box, or the host's); the line if it doesn't.
          const outside = (r: DOMRect, clips: Element | null): string | null => {
            const bound = clips ? clips.getBoundingClientRect() : box;
            if (r.left >= bound.left - TOLERANCE && r.right <= bound.right + TOLERANCE) return null;
            return `${painted ? 'is painted' : 'is'} at ${at(r, box)}, outside ${clips ? `${name(clips)}, which clips it (${at(bound, box)})` : `the host (0 to ${Math.round(box.width)}px)`}`;
          };

          const elements: Element[] = [host, ...host.querySelectorAll('*')].filter(
            (el) => !insideSvg(el),
          );
          for (const el of elements) {
            const r = el.getBoundingClientRect();
            if (el !== host && !(r.width === 0 && r.height === 0)) {
              const line = outside(r, painted ? clipper(el.parentElement) : null);
              if (line) fail(`${name(el)} ${line}`);
            }
            if (!painted) {
              const style = getComputedStyle(el);
              if (
                ['hidden', 'clip'].includes(style.overflowX) &&
                el.scrollWidth > el.clientWidth + TOLERANCE
              ) {
                fail(
                  `${name(el)} cuts off its content sideways (${el.scrollWidth}px of content in a box ${el.clientWidth}px wide)`,
                );
              }
            }
          }

          const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
          for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            const owner = node.parentElement;
            const text = (node.textContent ?? '').trim();
            if (!owner || !text || owner.closest('svg') || !shown(owner)) continue;
            const range = document.createRange();
            range.selectNodeContents(node);
            for (const r of range.getClientRects()) {
              if (r.width === 0 || r.height === 0) continue;
              const line = outside(r, painted ? clipper(owner) : null);
              if (line) fail(`the text "${text.slice(0, 24)}" in ${name(owner)} ${line}`);
            }
          }
        }
      } finally {
        host.style.width = '';
        off.remove();
      }
      // Each line once, and no more than a screenful: a host with one long word has dozens of the same.
      const lines = [...found];
      return lines.length > 24 ? [...lines.slice(0, 24), `and ${lines.length - 24} more`] : lines;
    },
    { instance, widths, painted: reading === 'painted', motionOff: MOTION_OFF_CSS },
  );
}
