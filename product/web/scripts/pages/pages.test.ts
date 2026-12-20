import { readFileSync } from 'node:fs';
import { isLinkShape, isUsernameShape, reservedNames, reservedSlugs } from '@hrizzup/core';
import { allRecords, checkSettings, findRecord, jsonbTextBytes } from '@hrizzup/elements';
import { describe, expect, it } from 'vitest';
import { addressProblem, LIMITS, MAIL_LIKE, pageProblems, pageSetProblems } from './check.ts';
import { elements250 } from './elements-250.ts';
import { pageFiles } from './index.ts';
import { pim } from './pim.ts';
import { roundaboutRadio } from './roundabout-radio.ts';
import type { PageFile } from './types.ts';

/**
 * The sample page files (docs/design/pages.md, section 5.4; T12): each one keeps the rules the seed refuses a file for, and the
 * three are the pages the design describes. The rules are read twice: here, from the files as they are, and in `check.ts`,
 * which the seed runs before it writes. The last block shows that `check.ts` can fail, by breaking a copy of `pim` each way.
 */

const COUNT_DOES_NOT_MATCH = 'the three files are the three the design names';
const clone = <T>(value: T): T => structuredClone(value);

/** The slots of one element of a file, to break them in a copy. */
function slotsOf(file: PageFile, name: string): Record<string, unknown> {
  const element = file.elements[name];
  if (!element) throw new Error(`${name} is not an element of ${file.username}`);
  return element.settings.slots;
}

/** Every string of a value, however deep. */
function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value !== null && typeof value === 'object') return Object.values(value).flatMap(strings);
  return [];
}

describe('every page file', () => {
  it(COUNT_DOES_NOT_MATCH, () => {
    expect(pageFiles.map((file) => file.username)).toEqual([
      'pim',
      'roundabout_radio',
      'elements_250',
    ]);
    expect(pageFiles).toEqual([pim, roundaboutRadio, elements250]);
  });

  it('has no problem by the rules the seed refuses a file for', () => {
    expect(pageSetProblems(pageFiles)).toEqual([]);
  });

  describe.each(pageFiles.map((file) => [file.username, file] as const))('%s', (_name, file) => {
    it('has a username that fits, is not reserved and does not start with run_', () => {
      expect(isUsernameShape(file.username)).toBe(true);
      expect(reservedNames).not.toContain(file.username);
      expect(file.username.startsWith('run_')).toBe(false);
    });

    it('has a display name of at most 80 characters on one line', () => {
      expect([...file.displayName].length).toBeGreaterThan(0);
      expect([...file.displayName].length).toBeLessThanOrEqual(80);
      expect(file.displayName).not.toMatch(/[\r\n]/);
      expect(file.displayName).toBe(file.displayName.trim());
    });

    it('has link titles of at most 60 characters on one line, as the database keeps them', () => {
      for (const link of file.links) {
        if (link.title === null) continue;
        expect([...link.title].length, link.title).toBeGreaterThan(0);
        expect([...link.title].length, link.title).toBeLessThanOrEqual(60);
        expect(link.title).not.toMatch(/[\r\n]/);
        expect(link.title).toBe(link.title.trim());
      }
    });

    it('has the root link first and once, exactly as create_account makes it', () => {
      const [root, ...others] = file.links;
      expect({ slug: root?.slug, title: root?.title, listed: root?.listed }).toEqual({
        slug: null,
        title: null,
        listed: true,
      });
      expect(Object.keys(root ?? {}).sort()).toEqual(['elements', 'listed', 'slug', 'title']);
      expect(others.every((link) => typeof link.slug === 'string')).toBe(true);
    });

    it('has other links whose slugs fit, are not reserved and are not repeated', () => {
      const slugs = file.links.flatMap((link) => (link.slug === null ? [] : [link.slug]));
      expect(slugs.length).toBeLessThanOrEqual(LIMITS.linksPerPage - 1);
      for (const slug of slugs) {
        expect(isLinkShape(slug), slug).toBe(true);
        expect(reservedSlugs, slug).not.toContain(slug);
      }
      expect(new Set(slugs).size).toBe(slugs.length);
    });

    it("has settings that pass the library's own check, and kinds its records allow", () => {
      for (const [name, element] of Object.entries(file.elements)) {
        const checked = checkSettings(element.element, element.version, element.settings);
        expect(checked.ok, name).toBe(true);
        const record = findRecord(element.element, element.version);
        expect(record, name).toBeDefined();
        expect(record?.kinds, name).toContain(element.kind);
        expect(element.kind as string, name).not.toBe('with_visitors');
      }
    });

    it('places every element, and every name a link lists is an element of the file', () => {
      const placed = new Set(file.links.flatMap((link) => link.elements));
      expect([...placed].sort()).toEqual(Object.keys(file.elements).sort());
    });

    it('holds only made-up addresses: example.com, example.org and @example.com, no tel:', () => {
      for (const text of strings(file.elements)) {
        expect(addressProblem(text), text).toBeNull();
        expect(text).not.toMatch(/tel:/i);
      }
      const addresses = strings(file.elements).filter((text) => /^(https?:|mailto:)/.test(text));
      expect(addresses.length).toBeGreaterThan(0);
      for (const address of addresses) {
        expect(address).toMatch(/^(https:\/\/example\.(com|org)(\/|$)|mailto:[^@]+@example\.com$)/);
      }
    });

    it('puts the elements with a behaviour after every other element, on every link', () => {
      for (const link of file.links) {
        const behaves = link.elements.map((name) => {
          const element = file.elements[name];
          return element && findRecord(element.element, element.version)?.behaviour !== false;
        });
        const firstBehaviour = behaves.indexOf(true);
        if (firstBehaviour !== -1) {
          expect(behaves.slice(firstBehaviour).every(Boolean)).toBe(true);
        }
      }
    });

    it("stays within the database's limits", () => {
      expect(Object.keys(file.elements).length).toBeLessThanOrEqual(LIMITS.elementsPerPage);
      for (const link of file.links) {
        expect(link.elements.length).toBeLessThanOrEqual(LIMITS.elementsPerPage);
      }
      const total = Object.values(file.elements).reduce(
        (sum, element) => sum + jsonbTextBytes(element.settings),
        0,
      );
      expect(total).toBeLessThan(512 * 1024);
    });
  });
});

describe('pim', () => {
  it('is a listed person with one link holding all eight elements of the library, the blog list and the moon last', () => {
    expect(pim.kind).toBe('person');
    expect(pim.listed).toBe(true);
    expect(pim.displayName).toBe('Pim Okonkwo-Reyes');
    expect(pim.links).toHaveLength(1);
    const keys = (pim.links[0]?.elements ?? []).map((name) => pim.elements[name]?.element);
    expect(keys).toHaveLength(8);
    expect([...keys].sort()).toEqual(allRecords.map((record) => record.key).sort());
    expect(keys.slice(-2)).toEqual(['content/blog-post-list', 'widgets/moon-phase']);
  });
});

describe('roundabout_radio', () => {
  it("is a listed business: about, contact, rooms and divider on the root; the sidebar and the blog list on 'repairs'", () => {
    expect(roundaboutRadio.kind).toBe('business');
    expect(roundaboutRadio.listed).toBe(true);
    expect(roundaboutRadio.displayName).toBe('Roundabout Radio Repair');
    const keysOf = (slug: string | null) =>
      (roundaboutRadio.links.find((link) => link.slug === slug)?.elements ?? []).map(
        (name) => roundaboutRadio.elements[name]?.element,
      );
    expect(keysOf(null)).toEqual([
      'content/about-me-card',
      'social/contact-bullet-row-envelope',
      'navigation/named-rooms-link-hub',
      'decorations/divider-lace-ribbon',
    ]);
    const repairs = roundaboutRadio.links[1];
    expect(repairs).toMatchObject({ slug: 'repairs', title: 'Repairs', listed: true });
    expect(keysOf('repairs')).toEqual(['navigation/sidebar-link-boxes', 'content/blog-post-list']);
  });
});

describe('elements_250', () => {
  const source = (name: string) => {
    const element = elements250.elements[name];
    return Object.values(pim.elements).find(
      (candidate) => JSON.stringify(candidate) === JSON.stringify(element),
    );
  };

  it('is an unlisted business whose one link holds exactly 250 elements', () => {
    expect(elements250.kind).toBe('business');
    expect(elements250.listed).toBe(false);
    expect(elements250.links).toHaveLength(1);
    expect(elements250.links[0]?.elements).toHaveLength(250);
    expect(Object.keys(elements250.elements)).toHaveLength(250);
  });

  it("makes each element a copy of one of pim's, settings and all", () => {
    for (const name of elements250.links[0]?.elements ?? []) {
      expect(source(name), name).toBeDefined();
    }
  });

  it("cycles pim's six elements without a behaviour for the first 188, then alternates the blog list and the moon", () => {
    const keys = (elements250.links[0]?.elements ?? []).map(
      (name) => elements250.elements[name]?.element,
    );
    const plain = (pim.links[0]?.elements ?? [])
      .map((name) => pim.elements[name]?.element)
      .filter((key) => key !== 'content/blog-post-list' && key !== 'widgets/moon-phase');
    expect(plain).toHaveLength(6);
    keys.slice(0, 188).forEach((key, index) => {
      expect(key, `element ${index + 1}`).toBe(plain[index % 6]);
    });
    keys.slice(188).forEach((key, index) => {
      expect(key, `element ${189 + index}`).toBe(
        index % 2 === 0 ? 'content/blog-post-list' : 'widgets/moon-phase',
      );
    });
    expect(keys.slice(188)).toHaveLength(62);
  });

  it('keeps its settings under half the 1 MB snapshot', () => {
    const total = Object.values(elements250.elements).reduce(
      (sum, element) => sum + jsonbTextBytes(element.settings),
      0,
    );
    expect(total).toBeLessThan(512 * 1024);
  });
});

describe('usernames.txt', () => {
  it("lists exactly the files' names, one a line", () => {
    const text = readFileSync(new URL('./usernames.txt', import.meta.url), 'utf8');
    expect(text.endsWith('\n')).toBe(true);
    expect(text.trimEnd().split('\n')).toEqual(pageFiles.map((file) => file.username));
  });
});

describe('the rules can fail', () => {
  const broken = (change: (file: PageFile) => void): string[] => {
    const file = clone(pim);
    change(file);
    return pageProblems(file);
  };
  const a = (problems: string[], part: string) =>
    expect(
      problems.some((problem) => problem.includes(part)),
      problems.join(' | '),
    ).toBe(true);

  it('refuses a username that does not fit, a reserved one and one of the checks', () => {
    a(
      broken((file) => {
        file.username = 'Not Fitting';
      }),
      'username',
    );
    a(
      broken((file) => {
        file.username = 'admin';
      }),
      'reserved',
    );
    a(
      broken((file) => {
        file.username = 'run_abcd1234';
      }),
      'run_',
    );
  });

  it('refuses a display name over 80 characters, on two lines, or empty', () => {
    a(
      broken((file) => {
        file.displayName = 'x'.repeat(81);
      }),
      'display name',
    );
    a(
      broken((file) => {
        file.displayName = 'two\nlines';
      }),
      'display name',
    );
    a(
      broken((file) => {
        file.displayName = '';
      }),
      'display name',
    );
  });

  it('refuses a display name the database refuses, though it is short and on one line', () => {
    // `identity.accounts.display_name` is a `common.one_line`: the zero-width space, a soft hyphen and a bidirectional mark are not
    // allowed in it, and neither is a space at either end.
    for (const name of [
      'zero\u200bwidth',
      'soft\u00adhyphen',
      'right\u200eto left',
      ' leading',
      'trailing ',
    ]) {
      a(
        broken((file) => {
          file.displayName = name;
        }),
        'display name',
      );
    }
  });

  it('counts a display name by characters, as the database does: 80 emoji fit and 81 do not', () => {
    const named = (count: number) => (file: PageFile) => {
      file.displayName = '\u{1F600}'.repeat(count);
    };
    expect(broken(named(80))).toEqual([]);
    a(broken(named(81)), 'display name');
    expect(
      broken((file) => {
        file.displayName = 'x'.repeat(80);
      }),
    ).toEqual([]);
  });

  it('refuses a link title over 60 characters, on two lines, empty or with a hidden character', () => {
    const titled = (title: string) => (file: PageFile) =>
      void file.links.push({ slug: 'titled', title, listed: true, elements: [] });
    // The database refuses more than 60 characters (`identity._check_title`), where a file once passed up to 80.
    a(broken(titled('x'.repeat(61))), 'title of titled');
    a(broken(titled('x'.repeat(80))), 'title of titled');
    a(broken(titled('two\nlines')), 'title of titled');
    a(broken(titled('carriage\rreturn')), 'title of titled');
    a(broken(titled('')), 'title of titled');
    a(broken(titled('zero\u200bwidth')), 'title of titled');
    a(broken(titled(' leading')), 'title of titled');
    a(broken(titled('trailing ')), 'title of titled');
  });

  it('counts a link title by characters, as the database does: 60 fit and 61 do not', () => {
    const titled = (title: string | null) => (file: PageFile) =>
      void file.links.push({ slug: 'titled', title, listed: true, elements: [] });
    expect(broken(titled('x'.repeat(60)))).toEqual([]);
    expect(broken(titled('\u{1F600}'.repeat(60)))).toEqual([]);
    a(broken(titled('\u{1F600}'.repeat(61))), 'title of titled');
    expect(broken(titled(null))).toEqual([]);
    expect(broken(titled('Repairs'))).toEqual([]);
  });

  it('refuses a root that is not first and exactly as create_account makes it', () => {
    a(
      broken((file) => {
        file.links[0] = { slug: 'home', title: null, listed: true, elements: [] } as never;
      }),
      'root',
    );
    a(
      broken((file) => {
        (file.links[0] as { listed: boolean }).listed = false;
      }),
      'root',
    );
    a(
      broken((file) => {
        file.links.push({ slug: null, title: null, listed: true, elements: [] } as never);
      }),
      'root comes first and once',
    );
  });

  it('refuses a slug that does not fit, is reserved or comes twice', () => {
    const more = (slug: string) => (file: PageFile) =>
      void file.links.push({ slug, title: 'Other', listed: true, elements: [] });
    a(broken(more('Bad Slug')), 'not a link');
    a(broken(more(reservedSlugs[0] as string)), 'reserved');
    a(
      broken((file) => {
        more('twice')(file);
        more('twice')(file);
      }),
      'comes twice',
    );
  });

  it('refuses settings the library refuses, an unknown element and with_visitors', () => {
    a(
      broken((file) => {
        slotsOf(file, 'about').name = 42;
      }),
      'settings fail',
    );
    a(
      broken((file) => {
        (file.elements.about as { element: string }).element = 'content/nothing';
      }),
      'not in the library',
    );
    a(
      broken((file) => {
        (file.elements.about as { kind: string }).kind = 'with_visitors';
      }),
      'with_visitors',
    );
    a(
      broken((file) => {
        (file.elements.ribbon as { kind: string }).kind = 'for_you';
      }),
      'does not allow',
    );
  });

  it('refuses an element on no link, a name the file does not hold, and one listed twice', () => {
    a(
      broken((file) => void file.links[0]?.elements.pop()),
      'on no link',
    );
    a(
      broken((file) => void file.links[0]?.elements.push('missing')),
      'does not hold',
    );
    a(
      broken((file) => void file.links[0]?.elements.push('about')),
      'twice',
    );
  });

  it('refuses addresses outside example.com and example.org, other mail, and tel:', () => {
    const set = (value: string) => (file: PageFile) => {
      (slotsOf(file, 'about').links as unknown[])[0] = { label: 'x', href: value };
    };
    a(broken(set('https://example.net/')), 'outside');
    a(broken(set('http://example.com/')), 'scheme');
    a(broken(set('mailto:someone@example.org')), 'mail address');
    a(broken(set('tel:+10000000000')), 'tel:');
    a(broken(set('//example.com/')), 'no scheme');
    expect(addressProblem('https://example.com/ok')).toBeNull();
    expect(addressProblem('https://example.org/')).toBeNull();
    expect(addressProblem('mailto:me@example.com')).toBeNull();
    expect(addressProblem('virgo (rising: snack)')).toBeNull();
    expect(addressProblem('drop a line:')).toBeNull();
    expect(addressProblem('write to me@elsewhere.test')).toMatch(/mail address/);
  });

  it('reads a mail address in other text as it always did, with the same verdict on every string', () => {
    const MAIL = /mail address/;
    const mailLike = [
      'write to me@elsewhere.test',
      'me@elsewhere.test',
      'a@b',
      'x@y.z and more',
      'say hi: me@elsewhere.test',
      'one@two@three',
      'a@@b c@d',
      'ünï@çödé.test',
      '-@-',
    ];
    const notMailLike = [
      '',
      '@',
      'x@',
      '@x',
      ' @ ',
      'x @y',
      'x@ y',
      ':@x',
      '/@x',
      'b :@x',
      '@@',
      'x@@',
      '@@y',
      'no address here',
      'virgo (rising: snack)',
      'drop a line:',
    ];
    for (const text of mailLike) expect(addressProblem(text), text).toMatch(MAIL);
    for (const text of notMailLike) expect(addressProblem(text), text).toBeNull();

    // Beyond the cases above: the one-character form says yes exactly where the one-or-more form it replaced did, on every
    // string of up to six characters from an alphabet of the characters the pattern tells apart.
    const wasMailLike = /[^\s@:/]+@[^\s@]+/;
    const alphabet = ['a', '@', ' ', ':', '/', '.'];
    let strings = [''];
    let compared = 0;
    for (let length = 0; length <= 6; length++) {
      for (const text of strings) {
        expect(MAIL_LIKE.test(text), JSON.stringify(text)).toBe(wasMailLike.test(text));
        compared++;
      }
      strings = strings.flatMap((text) => alphabet.map((character) => text + character));
    }
    expect(compared).toBe(1 + 6 + 36 + 216 + 1296 + 7776 + 46656);
  });

  it('reads a very long string with no address in it in a blink, whatever it ends with', () => {
    const long = 100_000;
    for (const text of [
      'x'.repeat(long),
      `${'x'.repeat(long)}@`,
      '@'.repeat(long),
      'x@'.repeat(long / 2),
    ]) {
      const started = performance.now();
      const verdict = addressProblem(text);
      const took = performance.now() - started;
      expect(took, `${text.length} characters took ${took.toFixed(1)} ms`).toBeLessThan(50);
      expect(verdict === null, `${text.length} characters`).toBe(text !== 'x@'.repeat(long / 2));
    }
  });

  it('refuses an element with a behaviour above one without', () => {
    a(
      broken((file) => {
        const root = file.links[0];
        if (root) root.elements = ['notes', ...root.elements.filter((name) => name !== 'notes')];
      }),
      'below an element with a behaviour',
    );
  });

  it('refuses a username used by two files, and more than 250 elements', () => {
    expect(pageSetProblems([pim, pim]).some((problem) => problem.includes('two files'))).toBe(true);
    const big = clone(elements250);
    big.elements.e251 = clone(big.elements.e001 as never);
    big.links[0]?.elements.push('e251');
    a(pageProblems(big), 'more than 250');
  });

  it('refuses settings of 512 KB or more together', () => {
    const big = clone(elements250);
    for (const element of Object.values(big.elements)) {
      (element.settings.slots as Record<string, unknown>).padding = 'x'.repeat(2400);
    }
    const problems = pageProblems(big);
    expect(problems.some((problem) => problem.includes('512 KB'))).toBe(true);
  });
});
