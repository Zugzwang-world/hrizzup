import { readFileSync } from 'node:fs';
import { emptyPage, type Page, type Thing } from '@hrizzup/page';
import { type ElementRecord, TURNS } from '@hrizzup/shelf';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Frame, type FrameProps } from './index.ts';

const page: Page = emptyPage('person', 'Mo');
const thing: Thing = {
  id: 't_1',
  band: 'b_1',
  is: 'small/eleven-left',
  ver: 1,
  fill: {},
  look: {},
};
const record: ElementRecord = {
  key: 'small/eleven-left',
  version: 1,
  name: 'Eleven left',
  says: 'A board',
  fill: {},
  look: {},
  starts: [],
  about: [],
  small: true,
};
const html = (more: Partial<FrameProps> = {}) =>
  renderToStaticMarkup(createElement(Frame, { thing, page, record, ...more }));
const both = {
  ...record,
  still: { narrow: 'n.webp', wide: 'w.webp' },
  size: { turn: 720 },
} as const;

/** What a visitor sees before any script has run. */
describe('what stands there first', () => {
  it('is the element’s name on the page’s own paper when it has no photograph', () => {
    const [, paper, ink] = page.look.colours;
    expect(html()).toMatch(
      new RegExp(`<p [^>]*style="background:${paper};color:${ink}">Eleven left</p>`),
    );
    expect(html()).not.toContain('<img');
    expect(html({ record: both, view: 'full' })).toContain('Eleven left</p>');
  });

  it('can be read whatever the page’s colours are', () => {
    const dark = { ...page.look, colours: ['#000000', '#101010', '#202020', '#aa0000', '#00aa00'] };
    expect(html({ page: { ...page, look: dark as Page['look'] } })).toContain('color:#ffffff');
  });

  it('is their own name and photographs in a core element, never the example it was photographed with', () => {
    const fill = {
      name: { kind: 'text', ask: 'What is it called?', max: 60, from: 'name' },
      looks: { kind: 'list', max: 9, of: { kind: 'file', of: 'picture' } },
    };
    const core = { ...both, key: 'core/lookbook', small: undefined, fill } as never;
    const mine = { ...thing, fill: { name: { $from: 'name' }, looks: ['f_1', 'f_gone'] } };
    const file = { id: 'f_1', sort: 'picture', bytes: 1, wide: 300, tall: 200, url: 'blob:mine' };
    const said = html({ record: core, thing: mine, files: { f_1: file } as never });
    const { colours } = page.look;
    expect(said).toContain(`style="background:${colours[0]};color:${colours[2]}"`);
    expect(said).toContain('>Mo</p>');
    expect(said.match(/<img/g)).toHaveLength(1);
    expect(said).toContain('src="blob:mine"');
    // where the example itself is shown, whoever shows it says which photograph
    const example = html({ record: core, thing: mine, still: 'example.webp' });
    expect(example).toContain('example.webp');
    expect(example).not.toContain('blob:mine');
  });

  it('is the photograph, and only the one that shows is fetched', () => {
    const late = html({ record: both });
    expect(late).not.toContain('</p>');
    expect(late).not.toContain('preload');
    expect(late.match(/loading="lazy"/g)).toHaveLength(2);
    const first = html({ record: both, first: true });
    expect(first.match(/loading="lazy"/g)).toHaveLength(2);
    expect(first).toMatch(/<link rel="preload"[^>]*n\.webp"[^>]*media="\(max-width: 719\.98px\)"/);
    expect(first).toMatch(/<link rel="preload"[^>]*w\.webp"[^>]*media="\(min-width: 720px\)"/);
  });

  it('is the photograph of this very thing when there is one', () => {
    const own = html({ record: both, still: '/stills/t_1.webp', first: true });
    expect(own.match(/<img/g)).toHaveLength(1);
    expect(own).toContain('loading="eager"');
  });

  it('turns from its narrow shape to its wide one at every width an element may ask for', () => {
    const css = readFileSync(new URL('./frame.module.css', import.meta.url), 'utf8');
    for (const turn of TURNS) {
      expect(css).toContain(
        `@container (min-width: ${turn}px) {\n  .turn${turn} {\n    aspect-ratio: var(--wide);`,
      );
      expect(css).toContain(`  .turn${turn} .onlyWide {\n    display: block;`);
    }
  });
});
