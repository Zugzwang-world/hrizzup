import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { AtRule, Rule } from 'postcss';
import postcss from 'postcss';
import { describe, expect, it } from 'vitest';
import { listCopies, PACKAGE_ROOT } from '../../scripts/copies.ts';
import { generateCss, hostSelector } from '../../scripts/generate.ts';
import { isDemoSelector } from '../../scripts/intake.ts';
import { generatedFiles } from '../../scripts/kit.ts';
import { generatedCss } from './index.ts';

const copies = listCopies();

/** The at-rules and style rules of a sheet, flattened in order, as `[kind, text]`. */
function outline(css: string): string[] {
  const out: string[] = [];
  postcss.parse(css).walk((node) => {
    if (node.type === 'atrule') {
      const atRule = node as AtRule;
      out.push(`@${atRule.name} ${atRule.params.replace(/\s+/g, ' ').trim()}`);
    }
  });
  return out;
}

/**
 * T23 (docs/design/pages-speed.md, section 6.4; elements.md, section 9, rule 5): no element version's CSS has `position: fixed`. A
 * page draws each slot later (`content-visibility: auto`), and the containment that comes with it would pin a fixed part to its
 * slot instead of the window. Both the kit's own sheet and the generated one a page carries are read, so an element can't get a fixed
 * part past intake or past generating.
 */
describe('no element has a fixed part (T23)', () => {
  const FIXED = /position\s*:\s*fixed/i;

  it('has the copies to read', () => {
    expect(copies.length).toBeGreaterThanOrEqual(8);
  });

  it.each(copies.map((copy) => [`${copy.key}@${copy.version}`, copy] as const))(
    '%s has no `position: fixed` in its kit CSS or its generated CSS',
    (name, copy) => {
      expect(copy.files['style.css'] as string).not.toMatch(FIXED);
      expect(generatedCss[name] as string).not.toMatch(FIXED);
    },
  );

  it('would catch one, in any spacing or case', () => {
    for (const css of [
      '.ik-x{position:fixed}',
      '.ik-x { POSITION : Fixed; }',
      'a{position\n:\tfixed}',
    ]) {
      expect(css).toMatch(FIXED);
    }
    expect('.ik-x{position:relative;top:fixed-ish}').not.toMatch(FIXED);
  });
});

/** T6: the committed generated CSS is what generating gives, and keeps the kit's own rules. */
describe('the generated CSS', () => {
  it('equals, file for file, what generating in memory gives', () => {
    for (const [path, text] of generatedFiles()) {
      expect(readFileSync(join(PACKAGE_ROOT, path), 'utf8'), path).toBe(text);
    }
  });

  it('has a sheet for every copy in its index, and nothing else', () => {
    expect(Object.keys(generatedCss).sort()).toEqual(
      copies.map((copy) => `${copy.key}@${copy.version}`).sort(),
    );
  });

  describe.each(copies.map((copy) => [`${copy.key}@${copy.version}`, copy] as const))(
    '%s',
    (name, copy) => {
      const kitCss = copy.files['style.css'] as string;
      const generated = generatedCss[name] as string;
      const parsed = postcss.parse(generated);
      const host = hostSelector(copy.key, copy.version);

      it('has every style rule\u2019s selectors start with the host', () => {
        let rules = 0;
        parsed.walkRules((rule) => {
          if ((rule.parent as AtRule | undefined)?.name === 'keyframes') return;
          rules++;
          for (const selector of rule.selectors)
            expect(selector.startsWith(`${host} .ik-`), selector).toBe(true);
        });
        expect(rules).toBeGreaterThan(5);
      });

      it('has every keyframe\u2019s selectors as the kit wrote them, unprefixed and in order', () => {
        const kit: string[][] = [];
        postcss.parse(kitCss).walkAtRules('keyframes', (atRule) => {
          atRule.walkRules((rule) => {
            kit.push(rule.selectors.map((selector) => selector.trim()));
          });
        });
        const made: string[][] = [];
        parsed.walkAtRules('keyframes', (atRule) => {
          atRule.walkRules((rule) => {
            made.push(rule.selectors.map((selector) => selector.trim()));
          });
        });
        expect(made).toEqual(kit);
        for (const selectors of made) {
          for (const selector of selectors)
            expect(selector, selector).toMatch(/^(from|to|\d+(\.\d+)?%)$/);
        }
      });

      it('has every at-rule\u2019s name and condition as the kit wrote them, in order, keyframes renamed with their version', () => {
        const expected = outline(kitCss).map((line) =>
          line.startsWith('@keyframes ') ? `${line}--v${copy.version}` : line,
        );
        expect(outline(generated)).toEqual(expected);
      });

      it('renames every keyframes and every use of its name, and leaves no old name behind', () => {
        const names = new Set<string>();
        postcss.parse(kitCss).walkAtRules('keyframes', (atRule) => {
          names.add(atRule.params.trim());
        });
        for (const old of names) {
          expect(generated, old).toContain(`@keyframes ${old}--v${copy.version}{`);
          expect(generated.includes(`@keyframes ${old}{`), old).toBe(false);
          expect(
            new RegExp(`(?<![A-Za-z0-9_-])${old}(?![A-Za-z0-9_-])`).test(generated),
            `${old} left bare`,
          ).toBe(false);
        }
        // Each animation in the kit's own rules points at a renamed keyframes.
        parsed.walkDecls(/^(-webkit-)?animation(-name)?$/, (decl) => {
          const used = /(ik-[a-z0-9-]+?)--v\d+/.exec(decl.value);
          if (decl.value.trim() === 'none') return;
          expect(used?.[0], decl.value).toBeDefined();
        });
      });

      it('holds no comment, no demo selector, no </style and no <!--', () => {
        expect(generated.includes('/*')).toBe(false);
        expect(/<\/style|<!--/i.test(generated)).toBe(false);
        parsed.walkRules((rule) => {
          for (const selector of rule.selectors) {
            expect(isDemoSelector(selector.replace(host, '').trim()), selector).toBe(false);
          }
        });
        expect(generated).not.toContain('.ik-demo');
        parsed.walkComments(() => {
          throw new Error('a comment');
        });
      });

      it('has one rule or at-rule a line', () => {
        const lines = generated.split('\n');
        expect(lines.length).toBe(parsed.nodes.length);
        for (const line of lines)
          expect(line.startsWith('.ik-host') || line.startsWith('@')).toBe(true);
      });

      it('keeps each rule\u2019s declarations, and their order, as the kit wrote them', () => {
        const props = (rules: Rule[]): string[] =>
          rules.flatMap((rule) =>
            (rule.nodes ?? [])
              .filter((node) => node.type === 'decl')
              .map((node) => (node as postcss.Declaration).prop),
          );
        const kitRules: Rule[] = [];
        postcss.parse(kitCss).walkRules((rule) => {
          if (rule.selectors.every((selector) => isDemoSelector(selector))) return;
          kitRules.push(rule);
        });
        const madeRules: Rule[] = [];
        parsed.walkRules((rule) => {
          madeRules.push(rule);
        });
        expect(props(madeRules)).toEqual(props(kitRules));
      });
    },
  );

  it('keeps the animated boxes\u2019 eight animations, each with its keyframes at 0.1-percent exactness', () => {
    const css = generatedCss['navigation/animated-heading-link-boxes@1'] as string;
    expect(css.match(/@keyframes /g)).toHaveLength(8);
    expect(css).toContain(
      '@keyframes ik-animated-heading-link-boxes-wobble--v1{50%{transform:rotate(12deg)}0%,100%{transform:rotate(-12deg)}}',
    );
    expect(css).toContain(
      '@keyframes ik-animated-heading-link-boxes-blink--v1{0%,86%,100%{transform:scaleY(1)}92%{transform:scaleY(0.1)}}',
    );
    expect(css).toContain(
      '@keyframes ik-animated-heading-link-boxes-spin--v1{to{transform:rotate(360deg)}}',
    );
  });

  it('keeps the blog\u2019s cursor, and the divider\u2019s inline images', () => {
    expect(generatedCss['content/blog-post-list@1']).toContain(
      '@keyframes ik-blog-post-list-blink--v1{50%{opacity:0}}',
    );
    expect(generatedCss['content/blog-post-list@1']).toContain(
      'animation:ik-blog-post-list-blink--v1 1.2s steps(1) infinite',
    );
    expect(generatedCss['decorations/divider-lace-ribbon@1']).toContain(
      'url("data:image/svg+xml,<svg xmlns=',
    );
  });
});

describe('generateCss', () => {
  const sheet = `
/* a comment */
.ik-demo { margin: 0; }
.ik-demo__stage { padding: 1px; }
.ik-x { --ik-a: red; color: var(--ik-a) !important; margin: 0 ; }
.ik-x__a, .ik-x__b:hover,
.ik-x__c > i { background:
    linear-gradient(red, blue),
    "a   b";   animation: ik-x-spin 1s linear infinite, ik-x-spin-fast 2s; }
.ik-x__empty { }
.ik-demo__x, .ik-x__kept { color: blue; }
@keyframes ik-x-spin { from { transform: rotate(0); } to { transform: rotate(360deg); } }
@keyframes ik-x-spin-fast { 0%, 50% { opacity: 0 } 100% { opacity: 1 } }
@media (max-width:  420px) {
  .ik-x__a { padding: 1px; }
  .ik-demo__gone { color: red; }
  @supports (display: grid) { .ik-x__a { display: grid; } }
}
@media (min-width: 9px) { .ik-demo__only { color: red; } }
@container (min-width: 10px) { .ik-x__b { color: red; } }
@supports not (display: grid) { .ik-demo { x: y; } }
@media (prefers-reduced-motion: reduce) { .ik-x__a { animation: none; } }
`;
  const host = '.ik-host[data-ik="test/x@3"]';

  it('scopes style rules, keeps keyframes, renames them with the version, and writes it compactly', () => {
    expect(generateCss(sheet, 'test/x', 3)).toBe(
      [
        `${host} .ik-x{--ik-a:red;color:var(--ik-a)!important;margin:0}`,
        `${host} .ik-x__a,${host} .ik-x__b:hover,${host} .ik-x__c > i{background:linear-gradient(red, blue), "a   b";animation:ik-x-spin--v3 1s linear infinite, ik-x-spin-fast--v3 2s}`,
        `${host} .ik-x__kept{color:blue}`,
        '@keyframes ik-x-spin--v3{from{transform:rotate(0)}to{transform:rotate(360deg)}}',
        '@keyframes ik-x-spin-fast--v3{0%,50%{opacity:0}100%{opacity:1}}',
        `@media (max-width: 420px){${host} .ik-x__a{padding:1px}@supports (display: grid){${host} .ik-x__a{display:grid}}}`,
        `@container (min-width: 10px){${host} .ik-x__b{color:red}}`,
        `@media (prefers-reduced-motion: reduce){${host} .ik-x__a{animation:none}}`,
      ].join('\n'),
    );
  });

  it('is deterministic', () => {
    expect(generateCss(sheet, 'test/x', 3)).toBe(generateCss(sheet, 'test/x', 3));
  });

  it('puts the version in the scope, so two versions of one element can share a page', () => {
    expect(generateCss('.ik-x { color: red; }', 'test/x', 1)).not.toBe(
      generateCss('.ik-x { color: red; }', 'test/x', 2),
    );
    expect(
      generateCss(
        '@keyframes ik-x-a { to { opacity: 0 } } .ik-x { animation: ik-x-a 1s; }',
        'test/x',
        2,
      ),
    ).toContain('ik-x-a--v2');
  });

  it('keeps a quoted string\u2019s own spaces and a content string\u2019s escapes', () => {
    expect(generateCss('.ik-x::before { content: "a\\2665  b"; }', 'test/x', 1)).toContain(
      'content:"a\\2665  b"',
    );
  });

  it('refuses output holding </style or <!--, in any case', () => {
    expect(() => generateCss('.ik-x { content: "</STYLE>"; }', 'test/x', 1)).toThrow(/<\/style/);
    expect(() => generateCss('.ik-x { content: "<!--"; }', 'test/x', 1)).toThrow(/<!--/);
  });

  it('refuses an at-rule it can\u2019t scope, rather than let it through', () => {
    expect(() => generateCss('@font-face { font-family: x; }', 'test/x', 1)).toThrow(/@font-face/);
    expect(() => generateCss('@layer a { .ik-x { color: red; } }', 'test/x', 1)).toThrow(/@layer/);
  });
});
