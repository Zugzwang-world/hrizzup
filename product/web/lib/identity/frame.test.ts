import { allRecords, defaultSettings, findRecord } from '@hrizzup/elements';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { drawable, FRAME_SHEET, Frame, type FrameProps } from './frame.tsx';

/**
 * The page's frame (docs/design/pages.md, section 4 and T4): one `h1` with the display name, the elements in the owner's order each
 * in a slot, the elements the code can't draw skipped and reported, a page with nothing drawn the name alone, the views only with two
 * or more, and the frame's sheet: its text as the design note gives it, its selectors, and the two values that make the heading grow
 * with the reader's text size. (This is a `.test.ts`, with `createElement`, since the website's tests are the `.test.ts` files.)
 */

const ACCOUNT = '019a6b3c-0000-7000-8000-000000000001';

const record = (key: string) => {
  const found = findRecord(key, 1);
  if (!found) throw new Error(`no record for ${key}`);
  return found;
};
/** An element of the library with its own default content and some slots changed, so each copy can be found in the page. */
const element = (key: string, instance: string, slots: Record<string, unknown> = {}) => {
  const defaults = defaultSettings(record(key)) as {
    tokens: object;
    slots: Record<string, unknown>;
  };
  return {
    key,
    version: 1,
    settings: { ...defaults, slots: { ...defaults.slots, ...slots } },
    instance,
  };
};

const draw = (props: Partial<FrameProps> = {}) =>
  renderToStaticMarkup(
    createElement(Frame, {
      displayName: 'Roundabout Radio Repair',
      account: ACCOUNT,
      views: [],
      elements: [],
      ...props,
    }),
  );

const COUNT = (html: string, pattern: RegExp) => (html.match(pattern) ?? []).length;

/** The stylesheets a page names, by `href`: React joins the hoisted ones of one group into one `<style>`, its hrefs separated by spaces. */
const sheets = (html: string) =>
  [...html.matchAll(/data-href="([^"]*)"/g)].flatMap((found) => (found[1] ?? '').split(' '));

afterEach(() => {
  vi.restoreAllMocks();
});

describe('the frame', () => {
  it('draws the display name as the one `h1`, and nothing else when nothing is drawn', () => {
    const html = draw();
    expect(COUNT(html, /<h1[ >]/g)).toBe(1);
    expect(html).toContain('<h1 class="hz-name">Roundabout Radio Repair</h1>');
    expect(html).not.toContain('class="hz-elements"');
    expect(html).not.toContain('class="hz-slot"');
    expect(html).not.toContain('<nav');
    expect(html).not.toContain('ik-host');
    // No stylesheet of an element when nothing is drawn: only the frame's own.
    expect(sheets(html)).toEqual(['hz:frame@1']);
  });

  it("escapes the display name, whatever's in it", () => {
    const html = draw({ displayName: '<script>alert(1)</script> & "Co"' });
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt; &amp; &quot;Co&quot;');
  });

  it("draws each element in the owner's order, each in its own slot, with its sheet once", () => {
    const html = draw({
      elements: [
        element('content/about-me-card', 'first', { name: 'Name-One' }),
        element('content/about-me-card', 'second', { name: 'Name-Two' }),
        element('decorations/divider-lace-ribbon', 'third'),
      ],
    });
    expect(COUNT(html, /class="hz-slot"/g)).toBe(3);
    expect(COUNT(html, /class="ik-host"/g)).toBe(3);
    const at = (text: string) => html.indexOf(text);
    expect(at('Name-One')).toBeGreaterThan(-1);
    expect(at('Name-One')).toBeLessThan(at('Name-Two'));
    // Each slot wraps exactly one host.
    for (const slot of html.split('class="hz-slot"').slice(1)) {
      expect(COUNT(slot.split('class="hz-slot"')[0] ?? '', /class="ik-host"/g)).toBe(1);
    }
    expect(html.indexOf('data-ik-instance="first"')).toBeLessThan(
      html.indexOf('data-ik-instance="second"'),
    );
    expect(html.indexOf('data-ik-instance="second"')).toBeLessThan(
      html.indexOf('data-ik-instance="third"'),
    );
    expect(sheets(html)).toEqual([
      'hz:frame@1',
      'ik:host',
      'ik:content/about-me-card@1',
      'ik:decorations/divider-lace-ribbon@1',
    ]);
    expect(COUNT(html, /<h1[ >]/g)).toBe(1);
  });

  it("puts the frame's sheet before the elements' (its own group of styles)", () => {
    const html = draw({ elements: [element('content/about-me-card', 'a')] });
    expect(sheets(html).slice(0, 2)).toEqual(['hz:frame@1', 'ik:host']);
  });

  it('skips an element the code does not have and one whose settings are refused, reporting each once without its settings', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const skipped = vi.fn();
    const items = [
      element('content/about-me-card', 'good', { name: 'Still-Here' }),
      {
        key: 'content/from-the-future',
        version: 9,
        settings: { secret: 'never logged' },
        instance: 'zz-future',
      },
      {
        key: 'content/about-me-card',
        version: 1,
        settings: { nope: 'never logged' },
        instance: 'zz-broken',
      },
    ];
    const { drawn } = drawable(ACCOUNT, items, skipped);
    expect(drawn.map((one) => one.instance)).toEqual(['good']);
    expect(skipped).toHaveBeenCalledTimes(2);
    expect(skipped).toHaveBeenCalledWith({
      account: ACCOUNT,
      element: 'content/from-the-future@9',
      reason: 'unknown_element',
    });
    expect(skipped).toHaveBeenCalledWith({
      account: ACCOUNT,
      element: 'content/about-me-card@1',
      reason: 'bad_settings',
    });
    expect(JSON.stringify(skipped.mock.calls)).not.toContain('never logged');

    const html = draw({ elements: items });
    expect(html).toContain('Still-Here');
    expect(COUNT(html, /class="hz-slot"/g)).toBe(1);
    expect(html).not.toContain('zz-future');
    expect(html).not.toContain('zz-broken');
    // Nothing is drawn in their place: no placeholder, no message.
    expect(html).not.toMatch(/could not be drawn|unknown|refused/i);
  });

  it('is the name alone when every element is skipped', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const html = draw({
      elements: [{ key: 'content/from-the-future', version: 1, settings: {}, instance: 'f' }],
    });
    expect(html).not.toContain('class="hz-elements"');
    expect(COUNT(html, /<h1[ >]/g)).toBe(1);
  });

  it('can draw every element version the library has (each alone on a page)', () => {
    for (const one of allRecords) {
      const html = draw({
        elements: [
          { key: one.key, version: one.version, settings: defaultSettings(one), instance: 'only' },
        ],
      });
      expect(COUNT(html, /class="hz-slot"/g), `${one.key}@${one.version}`).toBe(1);
      expect(COUNT(html, /<h1[ >]/g), `${one.key}@${one.version}`).toBe(1);
    }
  });
});

describe('the views', () => {
  const views = [
    { href: '/roundabout_radio', label: 'Roundabout Radio Repair', current: true },
    { href: '/roundabout_radio/repairs', label: 'Repairs', current: false },
  ];

  it('are a plain list of links with two or more, the root labelled with the name and the current one marked', () => {
    const html = draw({ views });
    expect(html).toContain('<nav class="hz-views" aria-label="Views">');
    expect(html).toContain(
      '<li><a href="/roundabout_radio" aria-current="page">Roundabout Radio Repair</a></li>',
    );
    expect(html).toContain('<li><a href="/roundabout_radio/repairs">Repairs</a></li>');
    expect(COUNT(html, /aria-current/g)).toBe(1);
    // Plain links: a full page load, never the client router (no `data-` attributes, no scripts, no `Link`).
    expect(html).not.toContain('<script');
    expect(html).not.toContain('data-nextjs');
    expect(html.indexOf('<h1')).toBeLessThan(html.indexOf('<nav'));
  });

  it('are not drawn with one view, or none', () => {
    expect(draw({ views: [] })).not.toContain('<nav');
    expect(draw({ views: [views[0] as (typeof views)[number]] })).not.toContain('<nav');
  });

  it('come before the elements', () => {
    const html = draw({ views, elements: [element('content/about-me-card', 'a')] });
    expect(html.indexOf('<nav')).toBeLessThan(html.indexOf('class="hz-elements"'));
  });
});

describe("the frame's sheet", () => {
  /** Every selector of every rule, in or out of `@media`, as written. */
  function selectors(sheet: string): string[] {
    const found: string[] = [];
    const rules = sheet.replace(/@media[^{]*\{/g, '').split('}');
    for (const rule of rules) {
      const head = rule.split('{')[0]?.trim();
      if (head) found.push(...head.split(',').map((one) => one.trim()));
    }
    return found;
  }

  it("is exactly the design note's text (section 4, rule 2): changing it is a decision, so this copy is changed with the note", () => {
    expect(FRAME_SHEET).toBe(
      [
        '.hz-page{all:initial;font-size:1rem;-webkit-text-size-adjust:100%;text-size-adjust:100%;display:block;min-height:100dvh;background:Canvas;color:CanvasText;color-scheme:light}',
        '.hz-column{display:block;box-sizing:border-box;width:100%;max-width:58rem;margin-inline:auto;padding:1.5rem 1rem}',
        '@media (min-width:40rem){.hz-column{padding:2rem 1.5rem}}',
        '.hz-name,.hz-views,.hz-views>ul,.hz-views>ul>li,.hz-views>ul>li>a{all:revert}',
        '.hz-name,.hz-views>ul>li>a{overflow-wrap:anywhere}',
        '.hz-elements{display:grid;grid-template-columns:minmax(0,1fr);row-gap:2rem}',
        '.hz-slot{min-width:0}',
      ].join('\n'),
    );
  });

  it('has only selectors that are a `.hz-` class or a child chain from one, so nothing reaches inside an `.ik-host`', () => {
    const all = selectors(FRAME_SHEET);
    expect(all.length).toBeGreaterThanOrEqual(8);
    for (const selector of all) {
      expect(selector, selector).toMatch(/^\.hz-[a-z]+(>[a-z]+)*$/);
    }
    expect(FRAME_SHEET).not.toContain('ik-');
  });

  it("sets `font-size: 1rem` and `text-size-adjust: 100%` right after `all: initial`, so the heading grows with the reader's text size", () => {
    const page = FRAME_SHEET.split('\n').find((line) => line.startsWith('.hz-page{')) as string;
    expect(page).toContain(
      '.hz-page{all:initial;font-size:1rem;-webkit-text-size-adjust:100%;text-size-adjust:100%;',
    );
    expect(page).toContain('color-scheme:light');
  });

  it("sets no font family: the browser's own default applies", () => {
    expect(FRAME_SHEET).not.toMatch(/font-family|font:/);
  });

  it("gives the frame's own heading, list and links the browser's defaults, wrapping a long name", () => {
    expect(FRAME_SHEET).toContain(
      '.hz-name,.hz-views,.hz-views>ul,.hz-views>ul>li,.hz-views>ul>li>a{all:revert}',
    );
    expect(FRAME_SHEET).toContain('.hz-name,.hz-views>ul>li>a{overflow-wrap:anywhere}');
  });

  it('holds no fixed width in pixels', () => {
    expect(FRAME_SHEET).not.toMatch(/\d\s*px/);
  });
});
