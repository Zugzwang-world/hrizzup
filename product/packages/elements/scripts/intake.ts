import { Window } from 'happy-dom';
import type { AtRule, ChildNode, Declaration, Rule } from 'postcss';
import postcss from 'postcss';

/**
 * The intake rules (design, section 5): what an element must hold to be taken from the kit. `kit take` checks
 * them on the copy it makes, and `kit/intake.test.ts` checks them again on every committed copy. A failure is a
 * reason in words, with the rule's number; a refused element's pull request says why (the element-intake skill).
 */

export type Violation = { readonly rule: number; readonly message: string };

/** The files of a copy, each as text. */
export type CopyText = { readonly [name: string]: string };

const KEY = /^[a-z0-9]+(-[a-z0-9]+)*\/[a-z0-9]+(-[a-z0-9]+)*$/;
const ALLOWED_AT_RULES = new Set(['media', 'supports', 'container', 'keyframes']);
const FORBIDDEN_IN_ROOT = [
  'h1',
  'script',
  'style',
  'iframe',
  'object',
  'embed',
  'img',
  'video',
  'audio',
  'source',
  'form',
];
const KEYFRAME_SELECTOR = /^(?:from|to|\d+(?:\.\d+)?%)$/;
const LICENCE_NOTICE = /SPDX-|copyright|©|\(c\)\s*\d{4}|licen[cs]e/i;

/** The text with its quoted strings taken out, so a `#` or `(` inside a string isn't read as CSS. */
const withoutStrings = (text: string): string =>
  text.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, '""');

/** A demo rule's selector: the kit's page furniture, which never ships (the kit's `tools/assemble.mjs` drops it). */
export const isDemoSelector = (selector: string): boolean => selector.trim().startsWith('.ik-demo');

const slugOf = (key: string): string => key.split('/')[1] ?? '';

/** The HTML between the kit's two markers, or what is wrong with them. */
function elementHtml(html: string): { fragment: string } | { problem: string } {
  const starts = [...html.matchAll(/<!--\s*ik:start\s*-->/g)];
  const ends = [...html.matchAll(/<!--\s*ik:end\s*-->/g)];
  if (starts.length !== 1 || ends.length !== 1) {
    return {
      problem: `index.html needs exactly one ik:start and one ik:end marker (found ${starts.length} and ${ends.length})`,
    };
  }
  const start = starts[0] as RegExpMatchArray & { index: number };
  const end = ends[0] as RegExpMatchArray & { index: number };
  const from = start.index + start[0].length;
  const to = end.index;
  if (to < from) return { problem: 'index.html has its ik:end marker before its ik:start' };
  return { fragment: html.slice(from, to) };
}

async function htmlViolations(key: string, html: string): Promise<Violation[]> {
  const found = elementHtml(html);
  if ('problem' in found) return [{ rule: 3, message: found.problem }];
  const slug = slugOf(key);
  const window = new Window({
    settings: {
      disableJavaScriptEvaluation: true,
      disableJavaScriptFileLoading: true,
      disableCSSFileLoading: true,
      disableComputedStyleRendering: true,
    },
  });
  try {
    window.document.body.innerHTML = found.fragment;
    const root = [...window.document.body.querySelectorAll('*')].find((element) =>
      element.classList.contains(`ik-${slug}`),
    );
    if (!root)
      return [{ rule: 3, message: `no element between the markers has the class ik-${slug}` }];
    const problems: Violation[] = [];
    for (const element of [root, ...root.querySelectorAll('*')]) {
      const tag = element.tagName.toLowerCase();
      if (FORBIDDEN_IN_ROOT.includes(tag)) {
        problems.push({ rule: 3, message: `the element's markup holds a <${tag}>` });
      }
      for (const attribute of element.getAttributeNames()) {
        const name = attribute.toLowerCase();
        if (name.startsWith('on'))
          problems.push({ rule: 3, message: `<${tag}> has an ${name} attribute` });
        if (name === 'style') problems.push({ rule: 3, message: `<${tag}> has a style attribute` });
      }
    }
    return problems;
  } finally {
    await window.happyDOM.close();
  }
}

/** The first class a selector starts with, when it starts with a class at all. */
const firstClass = (selector: string): string | null =>
  /^\.([A-Za-z0-9_-]+)/.exec(selector)?.[1] ?? null;

function cssViolations(key: string, css: string, meta: { tokens?: unknown }): Violation[] {
  const slug = slugOf(key);
  const problems: Violation[] = [];
  let root: ReturnType<typeof postcss.parse>;
  try {
    root = postcss.parse(css);
  } catch (error) {
    return [{ rule: 4, message: `style.css doesn't parse: ${(error as Error).message}` }];
  }
  const ownClass = (selector: string): boolean => {
    const first = firstClass(selector);
    return (
      first !== null &&
      (first === `ik-${slug}` ||
        first.startsWith(`ik-${slug}__`) ||
        first.startsWith(`ik-${slug}--`))
    );
  };

  let reducedMotion = false;
  let motion = false;
  let urls = 0;
  let dataUrls = 0;
  const rootTokens = new Set<string>();

  const declaration = (decl: Declaration): void => {
    const prop = decl.prop.toLowerCase();
    const value = decl.value;
    urls += (value.match(/url\(/gi) ?? []).length;
    dataUrls += (value.match(/url\(\s*["']?\s*data:image\//gi) ?? []).length;
    const plain = withoutStrings(value);
    if (
      /(^|[^a-z0-9-])(-[a-z]+-)?(image|image-set|cross-fade|src|element|paint|expression)\s*\(/i.test(
        plain,
      )
    ) {
      problems.push({
        rule: 6,
        message: `${decl.prop} uses a function that fetches or runs something`,
      });
    }
    if (prop === 'position' && /^(fixed|sticky)$/i.test(value.trim())) {
      problems.push({
        rule: 6,
        message: `position: ${value.trim()} anchors an element outside its own box`,
      });
    }
    if (prop === 'view-transition-name' || prop === 'anchor-name') {
      problems.push({ rule: 6, message: `${decl.prop} reaches outside the element` });
    }
    if (
      /^(-webkit-)?(animation|transition)(-|$)/.test(prop) &&
      value.trim().toLowerCase() !== 'none'
    ) {
      motion = true;
    }
  };

  root.walk((node: ChildNode) => {
    if (node.type === 'decl') return declaration(node);
    if (node.type === 'atrule') {
      const atRule = node as AtRule;
      if (atRule.parent?.type === 'rule') {
        problems.push({
          rule: 4,
          message: `@${atRule.name} sits inside a style rule (CSS nesting)`,
        });
      }
      if (!ALLOWED_AT_RULES.has(atRule.name)) {
        problems.push({
          rule: 5,
          message: `@${atRule.name} isn't allowed (only lower-case @media, @supports, @container and @keyframes)`,
        });
      } else if (atRule.name === 'keyframes' && !atRule.params.trim().startsWith(`ik-${slug}-`)) {
        problems.push({
          rule: 5,
          message: `@keyframes ${atRule.params.trim()} doesn't start with ik-${slug}-`,
        });
      } else if (
        atRule.name === 'media' &&
        atRule.parent?.type === 'root' &&
        /prefers-reduced-motion\s*:\s*reduce/i.test(atRule.params)
      ) {
        reducedMotion = true;
      }
      return;
    }
    if (node.type !== 'rule') return;
    const rule = node as Rule;
    if (rule.parent?.type === 'rule') {
      problems.push({
        rule: 4,
        message: `"${rule.selector}" is a rule inside a rule (CSS nesting)`,
      });
      return;
    }
    const inKeyframes =
      rule.parent?.type === 'atrule' && (rule.parent as AtRule).name === 'keyframes';
    if (inKeyframes) {
      for (const selector of rule.selectors.map((item) => item.trim())) {
        if (!KEYFRAME_SELECTOR.test(selector)) {
          problems.push({
            rule: 4,
            message: `keyframe selector "${selector}" isn't from, to or a percentage`,
          });
        }
      }
      return;
    }
    for (const selector of rule.selectors.map((item) => item.trim())) {
      if (isDemoSelector(selector)) continue;
      if (/#/.test(withoutStrings(selector))) {
        problems.push({ rule: 4, message: `selector "${selector}" holds an ID` });
      }
      if (!ownClass(selector)) {
        problems.push({
          rule: 4,
          message: `selector "${selector}" doesn't start with .ik-${slug}, .ik-${slug}__… or .ik-${slug}--…`,
        });
      }
    }
    if (rule.parent?.type === 'root' && rule.selector.trim() === `.ik-${slug}`) {
      for (const child of rule.nodes ?? []) {
        if (child.type === 'decl' && child.prop.startsWith('--ik-')) rootTokens.add(child.prop);
      }
    }
  });

  if (urls !== dataUrls) {
    problems.push({
      rule: 6,
      message: 'every url( must hold a data:image/ address (no file, no network)',
    });
  }
  if (motion && !reducedMotion) {
    problems.push({
      rule: 8,
      message:
        'it animates or transitions but has no @media (prefers-reduced-motion: reduce) block',
    });
  }
  const declared = Object.keys(
    (meta.tokens as { [name: string]: unknown } | undefined) ?? {},
  ).sort();
  const onRoot = [...rootTokens].sort();
  if (JSON.stringify(declared) !== JSON.stringify(onRoot)) {
    problems.push({
      rule: 7,
      message: `the custom properties on .ik-${slug} (${onRoot.join(', ')}) aren't exactly meta.json's tokens (${declared.join(', ')})`,
    });
  }
  return problems;
}

type Meta = {
  id?: unknown;
  category?: unknown;
  provenance?: unknown;
  sources?: unknown;
  seen_on?: unknown;
  js?: unknown;
  tokens?: unknown;
};

function metaViolations(key: string, files: CopyText, meta: Meta): Violation[] {
  const problems: Violation[] = [];
  if (!KEY.test(key) || key.length > 100) {
    problems.push({
      rule: 1,
      message: `the key "${key}" isn't category/slug in lower-case letters, digits and hyphens (100 characters at most)`,
    });
  }
  if (key.startsWith('custom/'))
    problems.push({
      rule: 1,
      message: "the category custom is for a person's own code, never the library",
    });
  if (meta.id !== key)
    problems.push({
      rule: 1,
      message: `meta.json's id (${JSON.stringify(meta.id)}) isn't the key ${key}`,
    });
  if (meta.provenance !== 'observed' && meta.provenance !== 'common-pattern') {
    problems.push({
      rule: 2,
      message: 'meta.json\'s provenance must be "observed" or "common-pattern"',
    });
  }
  const links: string[] = [];
  for (const list of [meta.sources, meta.seen_on]) {
    if (list === undefined) continue;
    if (!Array.isArray(list)) {
      problems.push({ rule: 2, message: "meta.json's sources and seen_on must be lists" });
      continue;
    }
    for (const item of list as { site?: unknown; url?: unknown; note?: unknown }[]) {
      if (
        typeof item?.url !== 'string' ||
        typeof item.site !== 'string' ||
        typeof item.note !== 'string'
      ) {
        problems.push({
          rule: 2,
          message: 'every source and seen_on entry needs a site, a url and a note',
        });
      } else {
        links.push(item.url);
      }
    }
  }
  if (links.length === 0)
    problems.push({ rule: 2, message: 'it has no source link (sources or seen_on)' });
  for (const url of links) {
    if (!url.startsWith('https://'))
      problems.push({ rule: 2, message: `source link ${url} isn't https://` });
  }
  if (meta.js !== Object.hasOwn(files, 'script.js')) {
    problems.push({
      rule: 2,
      message: "meta.json's js must be true exactly when script.js exists",
    });
  }
  return problems;
}

/**
 * Every intake rule broken by an element's files, empty when it can be taken. `files` holds each file's text by
 * name; `key` is `category/slug`.
 */
export async function intakeViolations(key: string, files: CopyText): Promise<Violation[]> {
  const problems: Violation[] = [];
  for (const name of ['index.html', 'style.css', 'README.md', 'meta.json']) {
    if (!Object.hasOwn(files, name)) problems.push({ rule: 1, message: `${name} is missing` });
  }
  if (problems.length > 0) return problems;
  let meta: Meta;
  try {
    meta = JSON.parse(files['meta.json'] as string) as Meta;
  } catch {
    return [{ rule: 1, message: "meta.json isn't JSON" }];
  }
  problems.push(...metaViolations(key, files, meta));
  problems.push(...(await htmlViolations(key, files['index.html'] as string)));
  problems.push(...cssViolations(key, files['style.css'] as string, meta));
  for (const [name, text] of Object.entries(files)) {
    if (LICENCE_NOTICE.test(text)) {
      problems.push({
        rule: 9,
        message: `${name} holds a licence notice, a copyright line or an SPDX tag`,
      });
    }
  }
  return problems;
}
