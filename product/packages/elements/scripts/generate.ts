import type { AtRule, ChildNode, Declaration, Rule } from 'postcss';
import postcss from 'postcss';
import { compareText } from './copies.ts';
import { isDemoSelector } from './intake.ts';

/**
 * Scoped CSS from a kit stylesheet (design, section 5, "generate"). Deterministic: the output is committed and
 * `generated.test.ts` runs this again to prove the committed files are current.
 *
 * - Comments, demo rules, empty rules and any at-rule left with nothing inside are dropped.
 * - Every selector of every style rule gets the element version's host in front, `.ik-host[data-ik="<key>@<N>"] `:
 *   the scope (the version included, so two versions of one element can share a page), the same (0,2,0) added to
 *   every selector, so the kit's own rules keep their order among themselves and beat the host sheet's reset.
 * - Keyframes keep their own selectors (`from`, `50%`, `0%, 100%`): a prefixed keyframe selector is invalid, the
 *   browser drops that keyframe and the animation does nothing. Only the `@keyframes` name is renamed, to
 *   `<name>--v<N>`, and every use of it in `animation` and `animation-name` (and their `-webkit-` forms).
 * - At-rule conditions are copied as the kit wrote them, trimmed.
 * - Written compactly: `selector,selector{property:value;...}`, one top-level rule or at-rule a line, values as
 *   the kit wrote them with each run of white space outside quoted strings written as one space, and
 *   `!important` kept as `property:value!important`.
 */

const NESTING_AT_RULES = new Set(['media', 'supports', 'container']);
const ANIMATION_PROPERTIES = new Set([
  'animation',
  'animation-name',
  '-webkit-animation',
  '-webkit-animation-name',
]);

/** Each run of white space outside quoted strings as one space, trimmed. */
export function collapseWhitespace(text: string): string {
  let out = '';
  let quote: string | null = null;
  let pendingSpace = false;
  for (let i = 0; i < text.length; i++) {
    const c = text.charAt(i);
    if (quote !== null) {
      out += c;
      if (c === '\\') {
        i++;
        out += text.charAt(i);
      } else if (c === quote) {
        quote = null;
      }
    } else if (/\s/.test(c)) {
      pendingSpace = out !== '';
    } else {
      if (pendingSpace) out += ' ';
      pendingSpace = false;
      out += c;
      if (c === '"' || c === "'") quote = c;
      else if (c === '\\') {
        i++;
        out += text.charAt(i);
      }
    }
  }
  return out;
}

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The host a version's rules are scoped to. */
export const hostSelector = (key: string, version: number): string =>
  `.ik-host[data-ik="${key}@${version}"]`;

export function generateCss(css: string, key: string, version: number): string {
  const root = postcss.parse(css);
  const prefix = `${hostSelector(key, version)} `;
  const renames = new Map<string, string>();
  root.walkAtRules('keyframes', (atRule) => {
    const name = atRule.params.trim();
    renames.set(name, `${name}--v${version}`);
  });

  const value = (decl: Declaration): string => {
    let text = collapseWhitespace(decl.value);
    if (ANIMATION_PROPERTIES.has(decl.prop.toLowerCase())) {
      for (const [from, to] of renames) {
        text = text.replace(
          new RegExp(`(?<![A-Za-z0-9_-])${escapeRegExp(from)}(?![A-Za-z0-9_-])`, 'g'),
          to,
        );
      }
    }
    return `${decl.prop}:${text}${decl.important ? '!important' : ''}`;
  };

  const declarations = (rule: Rule): string =>
    (rule.nodes ?? [])
      .filter((node): node is Declaration => node.type === 'decl')
      .map(value)
      .join(';');

  const nodes = (children: readonly ChildNode[], inKeyframes: boolean): string[] => {
    const out: string[] = [];
    for (const node of children) {
      if (node.type === 'rule') {
        const body = declarations(node);
        if (body === '') continue;
        if (inKeyframes) {
          out.push(
            `${node.selectors.map((selector) => collapseWhitespace(selector)).join(',')}{${body}}`,
          );
          continue;
        }
        const selectors = node.selectors
          .map((selector) => collapseWhitespace(selector))
          .filter((selector) => !isDemoSelector(selector));
        if (selectors.length > 0) {
          out.push(`${selectors.map((selector) => prefix + selector).join(',')}{${body}}`);
        }
      } else if (node.type === 'atrule') {
        out.push(...atRule(node));
      } else if (node.type === 'decl') {
        throw new Error(`a declaration outside a rule: ${node.prop}`);
      }
    }
    return out;
  };

  const atRule = (node: AtRule): string[] => {
    const params = collapseWhitespace(node.params);
    if (node.name === 'keyframes') {
      const inner = nodes(node.nodes ?? [], true).join('');
      return inner === '' ? [] : [`@keyframes ${renames.get(params) ?? params}{${inner}}`];
    }
    if (!NESTING_AT_RULES.has(node.name)) throw new Error(`@${node.name} can't be generated`);
    const inner = nodes(node.nodes ?? [], false).join('');
    return inner === '' ? [] : [`@${node.name} ${params}{${inner}}`];
  };

  const output = nodes(root.nodes, false).join('\n');
  if (/<\/style|<!--/i.test(output)) throw new Error('the generated CSS holds </style or <!--');
  return output;
}

/** The generated module for one version: a header comment and the CSS as one string. */
export function generatedModule(key: string, version: number, css: string): string {
  return [
    `// Generated by scripts/kit.ts from kit/${key}/v${version}/style.css; do not edit.`,
    `export const css = ${JSON.stringify(css)};`,
    '',
  ].join('\n');
}

/** The map from `"<key>@<N>"` to each version's CSS. */
export function generatedIndex(versions: readonly { key: string; version: number }[]): string {
  const sorted = [...versions].sort((a, b) => compareText(a.key, b.key) || a.version - b.version);
  const imports = sorted.map(
    ({ key, version }, i) => `import { css as css${i} } from './${key}/v${version}.css.ts';`,
  );
  const entries = sorted.map(({ key, version }, i) => `  '${key}@${version}': css${i},`);
  return [
    '// Generated by scripts/kit.ts; do not edit.',
    ...imports,
    '',
    "/** Every element version's scoped stylesheet, by version key. */",
    'export const generatedCss: { readonly [versionKey: string]: string } = {',
    ...entries,
    '};',
    '',
  ].join('\n');
}
