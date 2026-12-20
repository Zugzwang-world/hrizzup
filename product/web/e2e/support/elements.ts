import { readFileSync } from 'node:fs';
import type { BrowserContext, Page } from '@playwright/test';

/**
 * What the elements' browser tests share (docs/design/elements.md, section 16, T33 to T39): waiting for the
 * scripts, serving the kit's own page from the committed copy, and reading an element's computed styles.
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
 * What differs between two reads of the same element, as lines for a failure's message: a different number of
 * nodes, a different tag at a place, a value that isn't equal, a shape's box more than 0.1 apart.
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
  return { focusVisible, nodes };
}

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
