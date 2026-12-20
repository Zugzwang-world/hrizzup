import { describe, expect, it } from 'vitest';
import { type Copy, listCopies } from '../scripts/copies.ts';
import { type CopyText, intakeViolations } from '../scripts/intake.ts';

const copies = listCopies();
const copyOf = (key: string): Copy => copies.find((copy) => copy.key === key) as Copy;
const rulesOf = async (key: string, files: CopyText): Promise<number[]> =>
  [...new Set((await intakeViolations(key, files)).map((violation) => violation.rule))].sort();

/** The about me card's files, with one changed. */
function changed(key: string, change: { [file: string]: (text: string) => string }): CopyText {
  const files = { ...copyOf(key).files };
  for (const [name, edit] of Object.entries(change)) files[name] = edit(files[name] as string);
  return files;
}

const ABOUT = 'content/about-me-card';
const ANIMATED = 'navigation/animated-heading-link-boxes';
const css = (add: string) => (text: string) => `${text}\n${add}\n`;

/** T4: the intake rules (design, section 5) hold for every committed copy, and each break is refused. */
describe('the intake rules', () => {
  it.each(copies.map((copy) => [`${copy.key}@${copy.version}`, copy] as const))(
    'hold for %s as committed',
    async (_name, copy) => {
      expect(await intakeViolations(copy.key, copy.files)).toEqual([]);
    },
  );

  it('refuse each break, with the rule it breaks', async () => {
    const cases: [string, string, CopyText, number][] = [
      [
        'a nested rule',
        ABOUT,
        changed(ABOUT, {
          'style.css': css('.ik-about-me-card { .ik-about-me-card__x { color: red; } }'),
        }),
        4,
      ],
      [
        'an at-rule inside a rule',
        ABOUT,
        changed(ABOUT, {
          'style.css': css('.ik-about-me-card { @media (min-width: 1px) { color: red; } }'),
        }),
        4,
      ],
      [
        '@font-face',
        ABOUT,
        changed(ABOUT, {
          'style.css': css('@font-face { font-family: x; src: url(data:image/png;base64,AA); }'),
        }),
        5,
      ],
      [
        '@import',
        ABOUT,
        changed(ABOUT, {
          'style.css': (text) => `@import url(https://example.com/x.css);\n${text}`,
        }),
        5,
      ],
      [
        '@layer',
        ABOUT,
        changed(ABOUT, { 'style.css': css('@layer base { .ik-about-me-card { color: red; } }') }),
        5,
      ],
      [
        '@property',
        ABOUT,
        changed(ABOUT, {
          'style.css': css(
            '@property --ik-x { syntax: "<color>"; inherits: false; initial-value: red; }',
          ),
        }),
        5,
      ],
      [
        'an upper-case at-rule name',
        ABOUT,
        changed(ABOUT, {
          'style.css': css('@MEDIA (min-width: 1px) { .ik-about-me-card { color: red; } }'),
        }),
        5,
      ],
      [
        'a keyframe selector that is not from, to or a percentage',
        ANIMATED,
        changed(ANIMATED, {
          'style.css': (text) =>
            text.replace(
              '50% { transform: translateY(-4px); }',
              'middle { transform: translateY(-4px); }',
            ),
        }),
        4,
      ],
      [
        'a keyframes name without the element\u2019s prefix',
        ANIMATED,
        changed(ANIMATED, {
          'style.css': (text) =>
            text.replace('@keyframes ik-animated-heading-link-boxes-bounce', '@keyframes bounce'),
        }),
        5,
      ],
      [
        'a selector without the element\u2019s class',
        ABOUT,
        changed(ABOUT, { 'style.css': css('a { color: red; }') }),
        4,
      ],
      [
        'a selector of another element\u2019s class',
        ABOUT,
        changed(ABOUT, { 'style.css': css('.ik-something-else { color: red; }') }),
        4,
      ],
      [
        'a selector holding an ID',
        ABOUT,
        changed(ABOUT, { 'style.css': css('.ik-about-me-card #x { color: red; }') }),
        4,
      ],
      [
        'an h1 in the element',
        ABOUT,
        changed(ABOUT, {
          'index.html': (text) =>
            text
              .replace('<h2 class="ik-about-me-card__name">', '<h1 class="ik-about-me-card__name">')
              .replace('</span></h2>', '</span></h1>'),
        }),
        3,
      ],
      [
        'an on* attribute',
        ABOUT,
        changed(ABOUT, {
          'index.html': (text) =>
            text.replace(
              '<article class="ik-about-me-card">',
              '<article class="ik-about-me-card" onclick="x()">',
            ),
        }),
        3,
      ],
      [
        'a style attribute',
        ABOUT,
        changed(ABOUT, {
          'index.html': (text) =>
            text.replace(
              '<p class="ik-about-me-card__blurb">',
              '<p class="ik-about-me-card__blurb" style="color:red">',
            ),
        }),
        3,
      ],
      [
        'an img in the element',
        ABOUT,
        changed(ABOUT, {
          'index.html': (text) =>
            text.replace('<figcaption', '<img src="x.png" alt=""><figcaption'),
        }),
        3,
      ],
      [
        'a script in the element',
        ABOUT,
        changed(ABOUT, {
          'index.html': (text) => text.replace('<figcaption', '<script>1</script><figcaption'),
        }),
        3,
      ],
      [
        'a form in the element',
        ABOUT,
        changed(ABOUT, {
          'index.html': (text) => text.replace('<figcaption', '<form></form><figcaption'),
        }),
        3,
      ],
      [
        'no start marker',
        ABOUT,
        changed(ABOUT, { 'index.html': (text) => text.replace('<!-- ik:start -->', '') }),
        3,
      ],
      [
        'two end markers',
        ABOUT,
        changed(ABOUT, {
          'index.html': (text) => text.replace('<!-- ik:end -->', '<!-- ik:end --><!-- ik:end -->'),
        }),
        3,
      ],
      [
        'no element with the class',
        ABOUT,
        changed(ABOUT, {
          'index.html': (text) =>
            text.replace('<article class="ik-about-me-card">', '<article class="other">'),
        }),
        3,
      ],
      [
        'a url( that is not data:image/',
        ABOUT,
        changed(ABOUT, { 'style.css': css('.ik-about-me-card__bar { background: url(x.png); }') }),
        6,
      ],
      [
        'a url( of a web address',
        ABOUT,
        changed(ABOUT, {
          'style.css': css(
            '.ik-about-me-card__bar { background: url("https://example.com/x.png"); }',
          ),
        }),
        6,
      ],
      [
        'image-set(',
        ABOUT,
        changed(ABOUT, {
          'style.css': css('.ik-about-me-card__bar { background: image-set("a.png" 1x); }'),
        }),
        6,
      ],
      [
        'image(',
        ABOUT,
        changed(ABOUT, {
          'style.css': css('.ik-about-me-card__bar { background: image("a.png"); }'),
        }),
        6,
      ],
      [
        'cross-fade(',
        ABOUT,
        changed(ABOUT, {
          'style.css': css('.ik-about-me-card__bar { background: cross-fade(red, blue); }'),
        }),
        6,
      ],
      [
        'position: fixed',
        ABOUT,
        changed(ABOUT, { 'style.css': css('.ik-about-me-card__bar { position: fixed; }') }),
        6,
      ],
      [
        'position: sticky',
        ABOUT,
        changed(ABOUT, { 'style.css': css('.ik-about-me-card__bar { position: sticky; }') }),
        6,
      ],
      [
        'view-transition-name',
        ABOUT,
        changed(ABOUT, { 'style.css': css('.ik-about-me-card__bar { view-transition-name: x; }') }),
        6,
      ],
      [
        'anchor-name',
        ABOUT,
        changed(ABOUT, { 'style.css': css('.ik-about-me-card__bar { anchor-name: --x; }') }),
        6,
      ],
      [
        'a token on the root that meta.json doesn\u2019t list',
        ABOUT,
        changed(ABOUT, {
          'style.css': (text) =>
            text.replace('--ik-shadow: #2d2347;', '--ik-shadow: #2d2347;\n  --ik-extra: 1px;'),
        }),
        7,
      ],
      [
        'a token meta.json lists that the root doesn\u2019t declare',
        ABOUT,
        changed(ABOUT, { 'style.css': (text) => text.replace('  --ik-shadow: #2d2347;\n', '') }),
        7,
      ],
      [
        'a transition with no reduced-motion block',
        ABOUT,
        changed(ABOUT, { 'style.css': css('.ik-about-me-card__bar { transition: color 1s; }') }),
        8,
      ],
      [
        'an animation with no reduced-motion block',
        ANIMATED,
        changed(ANIMATED, {
          'style.css': (text) =>
            text.replace(/@media \(prefers-reduced-motion: reduce\) \{[^}]*\{[^}]*\}\s*\}/, ''),
        }),
        8,
      ],
      [
        'a licence line',
        ABOUT,
        changed(ABOUT, { 'README.md': (text) => `${text}\nMIT licence.\n` }),
        9,
      ],
      [
        'a copyright line',
        ABOUT,
        changed(ABOUT, { 'style.css': (text) => `/* Copyright 2020 Someone */\n${text}` }),
        9,
      ],
      [
        'an SPDX tag',
        ABOUT,
        changed(ABOUT, { 'style.css': (text) => `/* SPDX-License-Identifier: MIT */\n${text}` }),
        9,
      ],
      [
        'an id that isn\u2019t the key',
        ABOUT,
        changed(ABOUT, {
          'meta.json': (text) =>
            text.replace('"id": "content/about-me-card"', '"id": "content/other"'),
        }),
        1,
      ],
      [
        'a category of custom',
        'custom/thing',
        changed(ABOUT, {
          'meta.json': (text) => text.replace('content/about-me-card', 'custom/thing'),
        }),
        1,
      ],
      ['a key with a capital', 'Content/about-me-card', copyOf(ABOUT).files, 1],
      [
        'a provenance that isn\u2019t known',
        ABOUT,
        changed(ABOUT, { 'meta.json': (text) => text.replace('"common-pattern"', '"recalled"') }),
        2,
      ],
      [
        'no source at all',
        ABOUT,
        changed(ABOUT, {
          'meta.json': (text) => JSON.stringify({ ...JSON.parse(text), seen_on: [], sources: [] }),
        }),
        2,
      ],
      [
        'a source link that is http',
        ABOUT,
        changed(ABOUT, {
          'meta.json': (text) => text.replace('https://koy.fish/', 'http://koy.fish/'),
        }),
        2,
      ],
      [
        'js true with no script.js',
        ABOUT,
        changed(ABOUT, { 'meta.json': (text) => text.replace('"js": false', '"js": true') }),
        2,
      ],
      [
        'a script.js with js false',
        ABOUT,
        { ...copyOf(ABOUT).files, 'script.js': '(() => {})();' },
        2,
      ],
    ];
    for (const [name, key, files, rule] of cases) {
      expect(await rulesOf(key, files), name).toContain(rule);
    }
  });

  it('accept the same files when nothing is broken, so each refusal above is its own', async () => {
    expect(await rulesOf(ABOUT, copyOf(ABOUT).files)).toEqual([]);
    expect(await rulesOf(ANIMATED, copyOf(ANIMATED).files)).toEqual([]);
  });

  it('refuse a copy missing a file, and a meta.json that isn\u2019t JSON', async () => {
    const { 'style.css': _style, ...withoutCss } = copyOf(ABOUT).files;
    expect(await rulesOf(ABOUT, withoutCss)).toEqual([1]);
    expect(await rulesOf(ABOUT, changed(ABOUT, { 'meta.json': () => '{' }))).toEqual([1]);
  });

  it('leave a keyframe\u2019s selectors alone: from, to, percentages and lists of them are the kit\u2019s own', async () => {
    const files = changed(ANIMATED, {
      'style.css': css(
        '@keyframes ik-animated-heading-link-boxes-x { from, 50.5% , to { opacity: 0; } }',
      ),
    });
    expect(await rulesOf(ANIMATED, files)).toEqual([]);
  });

  it('leave the demo rules alone, however they are written, and hold the rest to the rule', async () => {
    const demo = changed(ABOUT, {
      'style.css': css('.ik-demo__x > a, .ik-demo p { color: red; }'),
    });
    expect(await rulesOf(ABOUT, demo)).toEqual([]);
    const mixed = changed(ABOUT, { 'style.css': css('.ik-demo, a { color: red; }') });
    expect(await rulesOf(ABOUT, mixed)).toEqual([4]);
  });
});
