import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isValidElement } from 'react';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { linksOf } from '../contract/links-of.ts';
import { defaultSettings, longestSettings, randomSettings } from '../contract/samples.ts';
import { generatedCss } from '../generated/index.ts';
import { allRecords, versionKey } from '../records/index.ts';
import { BehaviourHost } from './behaviour-host.tsx';
import { HOST_SHEET } from './host.ts';
import { ElementStyles, PlacedElement, prepareElements } from './index.ts';

/**
 * T32 (design, section 16): `prepareElements`, the host sheet, the stylesheets' once-per-page loading and what
 * `PlacedElement` hands the client component. The client graph test is `client-graph.test.ts`.
 */

const HERE = dirname(fileURLToPath(import.meta.url));
const keyOf = (record: { key: string; version: number }) => versionKey(record.key, record.version);
const scripted = allRecords.filter((record) => record.behaviour !== false);

const item = (record: (typeof allRecords)[number], instance: string, settings?: unknown) => ({
  key: record.key,
  version: record.version,
  settings: settings ?? defaultSettings(record),
  instance,
});

describe('the host sheet', () => {
  it('is exactly the text of the design note’s section 9', () => {
    const note = readFileSync(join(HERE, '../../../../../docs/design/elements.md'), 'utf8');
    const section = note.slice(note.indexOf('## 9. CSS: scoping'));
    const sheet = /```css\n([\s\S]*?)\n```/.exec(section)?.[1];
    expect(HOST_SHEET).toBe(sheet);
  });

  it('is five rules, each on its own line', () => {
    expect(HOST_SHEET.split('\n')).toHaveLength(5);
    expect(HOST_SHEET).toContain('color-scheme:light');
    expect(HOST_SHEET).toContain('position:relative');
  });
});

describe('prepareElements', () => {
  it('gives 250 items over the eight versions nine styles, the host first and each version once', () => {
    const items = Array.from({ length: 250 }, (_, index) =>
      item(allRecords[index % allRecords.length] as (typeof allRecords)[number], `item-${index}`),
    );
    const { styles, elements } = prepareElements(items);
    expect(elements).toHaveLength(250);
    expect(elements.every((element) => element.ok)).toBe(true);
    expect(styles).toHaveLength(9);
    expect(styles[0]?.href).toBe('ik:host');
    expect(styles[0]?.css).toBe(HOST_SHEET);
    expect(new Set(styles.map((sheet) => sheet.href)).size).toBe(9);
    expect(styles.slice(1).map((sheet) => sheet.href)).toEqual(
      allRecords.map((record) => `ik:${keyOf(record)}`),
    );
    const total = styles.reduce((sum, sheet) => sum + sheet.css.length, 0);
    expect(total).toBe(
      HOST_SHEET.length +
        allRecords.reduce((sum, record) => sum + (generatedCss[keyOf(record)] as string).length, 0),
    );
  });

  it('lists each version in the order it first appears, and nothing for a page with nothing to draw', () => {
    const [a, b] = [allRecords[3], allRecords[1]] as [
      (typeof allRecords)[number],
      (typeof allRecords)[number],
    ];
    const { styles } = prepareElements([item(b, 'x'), item(a, 'y'), item(b, 'z')]);
    expect(styles.map((sheet) => sheet.href)).toEqual([
      'ik:host',
      `ik:${keyOf(b)}`,
      `ik:${keyOf(a)}`,
    ]);
    expect(prepareElements([]).styles).toEqual([]);
  });

  it('answers unknown_element and bad_settings, with codes and no settings in the log', () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    try {
      const record = allRecords[0] as (typeof allRecords)[number];
      const secret = 'a-private-words-marker';
      const { elements, styles } = prepareElements([
        { key: 'content/nothing', version: 1, settings: {}, instance: 'a' },
        { key: record.key, version: 99, settings: {}, instance: 'b' },
        item(record, 'c', {
          tokens: {},
          slots: { ...defaultSettings(record).slots, title: '', extra: secret },
        }),
        item(record, 'd', { tokens: {}, slots: {} }),
      ]);
      expect(elements.map((element) => (element.ok ? 'ok' : element.reason))).toEqual([
        'unknown_element',
        'unknown_element',
        'bad_settings',
        'bad_settings',
      ]);
      const empty = elements[3];
      expect(empty && !empty.ok && empty.problems.some((p) => p.code === 'missing_slot')).toBe(
        true,
      );
      expect(styles).toEqual([]);
      const logged = log.mock.calls.flat().join('\n');
      expect(logged).toContain(`${record.key}@99`);
      expect(logged).toContain('unknown_slot');
      expect(logged).not.toContain(secret);
    } finally {
      log.mockRestore();
    }
  });

  it('throws on a repeated or malformed instance, which is our bug and not a person’s data', () => {
    const record = allRecords[0] as (typeof allRecords)[number];
    expect(() => prepareElements([item(record, 'a'), item(record, 'a')])).toThrow(/twice/);
    for (const instance of ['', 'A', '-a', 'a b', 'a_b', 'a'.repeat(41), 'é']) {
      expect(() => prepareElements([item(record, instance)]), instance).toThrow(/instance/);
    }
    expect(() =>
      prepareElements([item(record, 'a'.repeat(40)), item(record, '0-9')]),
    ).not.toThrow();
  });

  it('writes only the tokens the settings name, and a choice as its option’s value', () => {
    const record = allRecords.find(
      (r) => r.key === 'navigation/sidebar-link-boxes',
    ) as (typeof allRecords)[number];
    const { elements } = prepareElements([
      item(record, 'a', {
        tokens: {
          '--ik-bullet': 'star',
          '--ik-link': '#112233',
          '--ik-width': '10deg',
          '--ik-nope': 'x',
        },
        slots: defaultSettings(record).slots,
      }),
      item(record, 'b'),
    ]);
    const [a, b] = elements;
    expect(a?.ok && a.style).toEqual({ '--ik-bullet': '"\\2605"', '--ik-link': '#112233' });
    expect(b?.ok && b.style).toEqual({});
  });

  it('gives a new hash for new settings and the same one for the same', () => {
    const record = allRecords[0] as (typeof allRecords)[number];
    const slots = defaultSettings(record).slots as { name: string };
    const hashOf = (settings: unknown) => {
      const [element] = prepareElements([item(record, 'a', settings)]).elements;
      return element?.ok ? element.hash : '';
    };
    const base = hashOf({ tokens: {}, slots });
    expect(base).toMatch(/^[0-9a-f]{8}$/);
    expect(hashOf({ tokens: {}, slots: { ...slots } })).toBe(base);
    // The keys' order doesn't matter, the content does.
    expect(hashOf({ slots, tokens: {} })).toBe(base);
    expect(hashOf({ tokens: {}, slots: { ...slots, name: `${slots.name}!` } })).not.toBe(base);
    expect(hashOf({ tokens: { '--ik-bg': '#000000' }, slots })).not.toBe(base);
  });
});

describe('PlacedElement', () => {
  const place = (record: (typeof allRecords)[number], settings?: unknown) => {
    const [element] = prepareElements([item(record, 'default', settings)]).elements;
    if (!element?.ok) throw new Error('prepared');
    return PlacedElement({ element });
  };

  for (const record of allRecords.filter((r) => r.behaviour === false)) {
    it(`draws ${keyOf(record)} in a plain host div`, () => {
      const placed = place(record);
      expect(isValidElement(placed)).toBe(true);
      const element = placed as { type: unknown; props: { [name: string]: unknown } };
      expect(element.type).toBe('div');
      expect(element.props).toMatchObject({
        className: 'ik-host',
        'data-ik': keyOf(record),
        'data-ik-instance': 'default',
      });
    });
  }

  for (const record of scripted) {
    it(`draws ${keyOf(record)} in BehaviourHost with exactly four props, and config as plain JSON`, () => {
      const settings = longestSettings(record);
      const placed = place(record, settings) as {
        type: unknown;
        key: string;
        props: { [name: string]: unknown };
      };
      expect(placed.type).toBe(BehaviourHost);
      expect(Object.keys(placed.props).sort()).toEqual([
        'children',
        'config',
        'instance',
        'versionKey',
      ]);
      expect(placed.props.versionKey).toBe(keyOf(record));
      expect(placed.props.instance).toBe('default');
      const config = placed.props.config as { [name: string]: unknown };
      expect(Object.keys(config).sort()).toEqual(
        [...(record.behaviour ? record.behaviour.config : [])].sort(),
      );
      expect(JSON.parse(JSON.stringify(config))).toEqual(config);
      for (const name of record.behaviour ? record.behaviour.config : []) {
        expect(config[name]).toEqual((settings.slots as { [name: string]: unknown })[name]);
      }
      expect(placed.key).toMatch(
        new RegExp(`^${keyOf(record).replace(/[/.]/g, '\\$&')}#default#[0-9a-f]{8}$`),
      );
      // Nothing that can't cross to the browser: no function, no record.
      expect(JSON.stringify(placed.props.config)).not.toContain('refine');
    });
  }

  it('remounts when the settings change: the key holds the hash', () => {
    const record = scripted.find(
      (r) => r.key === 'content/blog-post-list',
    ) as (typeof allRecords)[number];
    const a = place(record) as { key: string };
    const slots = defaultSettings(record).slots as { title: string };
    const b = place(record, { tokens: {}, slots: { ...slots, title: 'changed' } }) as {
      key: string;
    };
    expect(a.key).not.toBe(b.key);
  });

  it('draws nothing, and logs only the version and the error’s name, when a view throws', async () => {
    vi.resetModules();
    vi.doMock('../views/index.ts', () => ({
      findView: () => () => {
        throw new TypeError('the-private-words');
      },
    }));
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    try {
      const { PlacedElement: Broken } = await import('./placed.tsx');
      const { prepareElements: prepare } = await import('./prepare.ts');
      const record = allRecords[0] as (typeof allRecords)[number];
      const [element] = prepare([item(record, 'a')]).elements;
      if (!element?.ok) throw new Error('prepared');
      expect(Broken({ element })).toBeNull();
      const logged = log.mock.calls.flat().join('\n');
      expect(logged).toContain(keyOf(record));
      expect(logged).toContain('TypeError');
      expect(logged).not.toContain('the-private-words');
    } finally {
      log.mockRestore();
      vi.doUnmock('../views/index.ts');
      vi.resetModules();
    }
  });
});

describe('a page with many elements', () => {
  it('carries each version’s stylesheet once, however many copies it has', () => {
    const items = Array.from({ length: 40 }, (_, index) =>
      item(allRecords[index % allRecords.length] as (typeof allRecords)[number], `copy-${index}`),
    );
    const { styles, elements } = prepareElements(items);
    const html = renderToString(
      <html lang="en">
        {/* biome-ignore lint/style/noHeadElement: a test page, where React hoists the styles into the head */}
        <head>
          <title>t</title>
        </head>
        <body>
          <ElementStyles styles={styles} />
          {elements.map((element) =>
            element.ok ? <PlacedElement key={element.instance} element={element} /> : null,
          )}
        </body>
      </html>,
    );
    // React writes the sheets of one precedence as one tag, naming each href once, in order.
    const hrefs = /<style data-precedence="ik" data-href="([^"]*)">/.exec(html)?.[1]?.split(' ');
    expect(hrefs).toEqual(styles.map((sheet) => sheet.href));
    expect(html.match(/<style /g)).toHaveLength(1);

    expect(html.match(/class="ik-host"/g)).toHaveLength(40);
    // The styles are in the head, before the body's first element.
    expect(html.indexOf('<style ')).toBeLessThan(html.indexOf('<body'));
    for (const record of allRecords) {
      expect(
        html.split(`.ik-host[data-ik="${keyOf(record)}"] .ik-`).length - 1,
        keyOf(record),
      ).toBeGreaterThan(0);
    }
  });
});

/**
 * T27, against the markup (docs/design/identity-machine.md, section 13): the addresses `linksOf` gives for an element are exactly the
 * `href`s its view draws. An address that a view draws from anywhere but a link slot, or a link slot the walk skips, is reported
 * here, so the text, the labels and the API of a page can never name an address the page doesn't show.
 */
describe('linksOf against the rendered markup', () => {
  const entities: { readonly [entity: string]: string } = {
    '&amp;': '&',
    '&quot;': '"',
    '&#x27;': "'",
    '&lt;': '<',
    '&gt;': '>',
  };

  /** Every `href` the element's markup holds, as written in the address (one that only points inside the markup, `#id`, is not an address). */
  function hrefsDrawn(record: (typeof allRecords)[number], settings: unknown): string[] {
    const { elements } = prepareElements([item(record, 'x', settings)]);
    const [element] = elements;
    if (!element?.ok) throw new Error(`${keyOf(record)} did not prepare`);
    const markup = renderToStaticMarkup(<PlacedElement element={element} />);
    const found = [...markup.matchAll(/\shref="([^"]*)"/g)].map((match) =>
      (match[1] as string).replace(
        /&(?:amp|quot|lt|gt|#x27);/g,
        (entity) => entities[entity] as string,
      ),
    );
    return found.filter((href) => !href.startsWith('#'));
  }

  function settingsOf(record: (typeof allRecords)[number], seed: number | 'default' | 'longest') {
    if (seed === 'default') return defaultSettings(record);
    if (seed === 'longest') return longestSettings(record);
    return randomSettings(record, seed);
  }

  for (const record of allRecords) {
    it(`${keyOf(record)} gives the set of addresses its view draws`, () => {
      let drawnAtLeastOne = false;
      for (const seed of ['default', 'longest', 1, 2, 3, 4, 5] as const) {
        const settings = settingsOf(record, seed);
        const drawn = new Set(hrefsDrawn(record, settings));
        const read = new Set(linksOf(record, settings.slots).map((link) => link.href));
        expect([...read].sort(), `${keyOf(record)} (${seed})`).toEqual([...drawn].sort());
        if (drawn.size > 0) drawnAtLeastOne = true;
      }
      if (record.key === 'decorations/divider-lace-ribbon') {
        expect(drawnAtLeastOne).toBe(false);
        expect(linksOf(record, defaultSettings(record).slots)).toEqual([]);
      }
    });
  }

  it('can fail: the markup holds the address a slot was given, so a walk that skipped the slot would differ', () => {
    const record = allRecords.find((r) => r.key === 'navigation/sidebar-link-boxes');
    if (!record) throw new Error('the sidebar record');
    const settings = defaultSettings(record);
    const slots = settings.slots as { boxes: { links: { label: string; href: string }[] }[] };
    (slots.boxes[0] as { links: { label: string; href: string }[] }).links[0] = {
      label: 'x',
      href: 'https://example.com/seen',
    };
    expect(hrefsDrawn(record, settings)).toEqual(['https://example.com/seen']);
    expect(linksOf(record, settings.slots).map((link) => link.href)).toEqual([
      'https://example.com/seen',
    ]);
    // An empty slot draws a link with no address, and gives none.
    (slots.boxes[0] as { links: { label: string; href: string }[] }).links[0] = {
      label: 'x',
      href: '',
    };
    expect(hrefsDrawn(record, settings)).toEqual([]);
    expect(linksOf(record, settings.slots)).toEqual([]);
  });
});
