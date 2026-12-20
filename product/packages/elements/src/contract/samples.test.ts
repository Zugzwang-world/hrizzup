import { describe, expect, it } from 'vitest';
import { allRecords, records } from '../records/index.ts';
import { checkRecordSettings } from './check.ts';
import { bulkRecord, syntheticRecord } from './fixtures/index.ts';
import { type LinkField, linkOk } from './links.ts';
import {
  defaultSettings,
  defaultTokens,
  longestSettings,
  randomSettings,
  shortestSettings,
  unreservedSlug,
} from './samples.ts';
import { jsonbTextBytes } from './size.ts';
import type { ElementRecord, Field, LinkScheme } from './types.ts';

const every: readonly ElementRecord[] = [...allRecords, syntheticRecord];

/** T16: the samples fit their own rules, deterministically. */
describe.each(every.map((record) => [`${record.key}@${record.version}`, record] as const))(
  'samples of %s',
  (_name, record) => {
    it('has defaults that pass, with no token named and with every token named at its default', () => {
      expect(checkRecordSettings(record, defaultSettings(record))).toEqual({ ok: true });
      expect(
        checkRecordSettings(record, {
          tokens: defaultTokens(record),
          slots: defaultSettings(record).slots,
        }),
      ).toEqual({ ok: true });
    });

    it('has a longest sample under 32 KB that passes, and is deterministic', () => {
      const longest = longestSettings(record);
      expect(jsonbTextBytes(longest)).toBeLessThanOrEqual(32_768);
      expect(checkRecordSettings(record, longest)).toEqual({ ok: true });
      expect(longestSettings(record)).toEqual(longest);
    });

    it('has a shortest sample that passes, and is deterministic', () => {
      const shortest = shortestSettings(record);
      expect(checkRecordSettings(record, shortest)).toEqual({ ok: true });
      expect(shortestSettings(record)).toEqual(shortest);
    });

    it('has random samples that pass, the same for the same seed', () => {
      for (const seed of [1, 2, 3, 42, 1000]) {
        const settings = randomSettings(record, seed);
        expect(checkRecordSettings(record, settings), `seed ${seed}`).toEqual({ ok: true });
        expect(randomSettings(record, seed)).toEqual(settings);
      }
    });
  },
);

describe('the longest sample', () => {
  it('starts a long text with a run of W, then repeats a short word, and fills the maximum exactly', () => {
    const slots = longestSettings(records['content/about-me-card@1']).slots;
    expect(slots.name).toBe(
      `${'W'.repeat(24)} Wwwww Wwwww Wwwww Wwwww Wwwww Wwwww`.slice(0, 60).replace(/ $/, 'w'),
    );
    expect([...(slots.name as string)]).toHaveLength(60);
    expect((slots.title as string).startsWith('W'.repeat(24))).toBe(true);
    expect(slots.caption).toHaveLength(60);
    expect((slots.pronouns as string).startsWith('W'.repeat(20))).toBe(true);
    expect(slots.pronouns).toHaveLength(20);
  });

  it('never ends a text in a space', () => {
    for (const record of every) {
      const text = JSON.stringify(longestSettings(record));
      expect(text).not.toMatch(/ "/);
    }
  });

  it('holds one new line, at its middle, in a long text of 40 or more', () => {
    const blurb = longestSettings(records['content/about-me-card@1']).slots.blurb as string;
    expect(blurb).toHaveLength(600);
    expect(blurb.split('\n')).toHaveLength(2);
    expect(blurb.indexOf('\n')).toBe(300);
    const excerpt = (
      longestSettings(records['content/blog-post-list@1']).slots.posts as { excerpt: string }[]
    )[0];
    expect(excerpt?.excerpt.split('\n')).toHaveLength(2);
  });

  it('holds a slug of wwwwwwwwww- with no hyphen at either end, ending in its item\u2019s number', () => {
    const tags = (
      (
        longestSettings(records['content/blog-post-list@1']).slots.posts as { tags: string[] }[]
      )[0] as { tags: string[] }
    ).tags;
    expect(tags).toEqual([
      'wwwwwwwwww-wwwwwwww0',
      'wwwwwwwwww-wwwwwwww1',
      'wwwwwwwwww-wwwwwwww2',
      'wwwwwwwwww-wwwwwwww3',
    ]);
    for (const tag of tags) {
      expect(tag).toHaveLength(20);
      expect(tag).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
  });

  it('holds the most items every list allows, the last option, the last date and a true boolean', () => {
    const slots = longestSettings(syntheticRecord).slots;
    expect(slots.items).toHaveLength(3);
    expect(slots.people).toHaveLength(3);
    expect(slots.mode).toBe('b');
    expect(slots.count).toBe(10);
    expect(slots.flag).toBe(true);
    expect(slots.when).toBe('2099-12-31');
    expect(slots.must).toMatch(/^https:\/\/example\.com\/a+$/);
    expect(slots.mail).toHaveLength(80);
    expect(slots.phone).toMatch(/^tel:\+1+$/);
  });

  it('makes the contact card\u2019s email exactly 261 characters: a local part of 64, labels of 60, 60 and 59', () => {
    const email = longestSettings(records['social/contact-bullet-row-envelope@1']).slots
      .email as string;
    expect(email).toHaveLength(261);
    const [local, host] = email.slice('mailto:'.length).split('@') as [string, string];
    expect(local).toBe('w'.repeat(64));
    const labels = host.split('.');
    expect(labels.map((label) => label.length)).toEqual([60, 60, 59, 7]);
    expect(labels.slice(0, 3).every((label) => /^w+$/.test(label))).toBe(true);
    expect(labels.every((label) => label.length <= 63)).toBe(true);
    expect(host.length).toBeLessThanOrEqual(253);
  });

  it('drops the last item of the longest list until the whole fits 32 KB', () => {
    const longest = longestSettings(bulkRecord);
    expect(jsonbTextBytes(longest)).toBeLessThanOrEqual(32_768);
    const posts = longest.slots.posts as string[];
    expect(posts.length).toBeLessThan(100);
    expect(posts.length).toBeGreaterThan(5);
    expect(
      jsonbTextBytes({ tokens: {}, slots: { posts: [...posts, 'W'.repeat(600)] } }),
    ).toBeGreaterThan(32_768);
    expect(checkRecordSettings(bulkRecord, longest)).toEqual({ ok: true });
  });

  it('says so, rather than make settings the database would refuse, when no list can lose an item', () => {
    const slots = Object.fromEntries(
      'abcdefg'
        .split('')
        .map((name) => [
          name,
          { kind: 'long_text', label: name, min: 1, max: 5000, default: 'x' } as const,
        ]),
    );
    expect(() => longestSettings({ ...bulkRecord, slots })).toThrow(/32 KB/);
  });
});

/** Every list the field holds in `value`, with the field of its items. */
function listsIn(field: Field, value: unknown): { of: Field; items: unknown[] }[] {
  if (field.kind === 'list') {
    const items = value as unknown[];
    return [{ of: field.of, items }, ...items.flatMap((item) => listsIn(field.of, item))];
  }
  if (field.kind === 'group') {
    return Object.entries(field.fields).flatMap(([name, inner]) =>
      listsIn(inner, (value as { [name: string]: unknown })[name]),
    );
  }
  return [];
}

/** Whether a field's value can differ from item to item with its end changed: a text or an address is somewhere in it. */
function holdsText(field: Field): boolean {
  if (field.kind === 'group') return Object.values(field.fields).some(holdsText);
  if (field.kind === 'list') return holdsText(field.of);
  return (
    field.kind === 'text' ||
    field.kind === 'long_text' ||
    field.kind === 'link' ||
    field.kind === 'profile_link'
  );
}

describe('the longest sample\u2019s lists', () => {
  it('gives every item of every list a value of its own, for every record', () => {
    for (const record of every) {
      const slots = longestSettings(record).slots;
      for (const [name, slot] of Object.entries(record.slots)) {
        for (const { of, items } of listsIn(slot, slots[name])) {
          if (!holdsText(of) || items.length < 2) continue;
          const distinct = new Set(items.map((item) => JSON.stringify(item)));
          expect(distinct.size, `${record.key} ${name}`).toBe(items.length);
        }
      }
    }
  });

  it('keeps each text at its maximum length, whatever its position', () => {
    const slots = longestSettings(syntheticRecord).slots;
    expect(slots.items).toEqual(['WWWW0', 'WWWW1', 'WWWW2']);
    const people = slots.people as { name: string; tags: string[] }[];
    expect(people.map((person) => person.name)).toEqual(['WWWWWWWWW0', 'WWWWWWWWW1', 'WWWWWWWWW2']);
    expect(people.flatMap((person) => person.tags)).toEqual([
      'WWWW0',
      'WWWW1',
      'WWWW2',
      'WWWW3',
      'WWWW4',
      'WWWW5',
    ]);
  });

  it('writes the number as wide as the most different values need', () => {
    const posts = longestSettings(records['content/blog-post-list@1']).slots.posts as {
      title: string;
      excerpt: string;
      href: string;
    }[];
    expect(posts).toHaveLength(20);
    expect(posts[0]?.title.endsWith('00')).toBe(true);
    expect(posts[19]?.title.endsWith('19')).toBe(true);
    for (const post of posts) {
      expect([...post.title]).toHaveLength(120);
      expect([...post.excerpt]).toHaveLength(300);
      expect(post.href).toHaveLength(120);
      expect(post.excerpt.split('\n')).toHaveLength(2);
    }
    expect(new Set(posts.map((post) => post.href)).size).toBe(20);
  });

  it('ends an address of every scheme in its item\u2019s number, at the same length and still passing', () => {
    for (const schemes of [['https'], ['http'], ['mailto'], ['tel']] as const) {
      const field: LinkField = { schemes, max: 100 };
      const list = longestSettings({
        ...bulkRecord,
        slots: {
          l: {
            kind: 'list',
            label: 'L',
            min: 0,
            max: 12,
            of: { kind: 'link', label: 'A', schemes, max: 100 },
            default: [],
          },
        },
      }).slots.l as string[];
      expect(new Set(list).size, schemes[0]).toBe(12);
      for (const link of list) {
        expect(link, schemes[0]).toHaveLength(list[0]?.length as number);
        expect(linkOk(link, field), link).toBe(true);
      }
    }
  });

  it('gives the blog exactly the 8 distinct tags its rule allows, 4 different ones on every post', () => {
    const record = records['content/blog-post-list@1'];
    const posts = longestSettings(record).slots.posts as { tags: string[] }[];
    expect(posts).toHaveLength(20);
    for (const post of posts) {
      expect(post.tags).toHaveLength(4);
      expect(new Set(post.tags).size).toBe(4);
    }
    const distinct = new Set(posts.flatMap((post) => post.tags));
    expect([...distinct].sort()).toEqual(
      Array.from({ length: 8 }, (_, n) => `wwwwwwwwww-wwwwwwww${n}`),
    );
    expect(posts[0]?.tags[0]).toBe(posts[2]?.tags[0]);
    expect(posts[0]?.tags[0]).not.toBe(posts[1]?.tags[0]);
    expect(checkRecordSettings(record, longestSettings(record))).toEqual({ ok: true });
  });

  it('wraps its numbers at the largest count a record\u2019s own rule accepts, and no lower', () => {
    const rule = (slots: { readonly [name: string]: unknown }) =>
      new Set(slots.tags as string[]).size > 5
        ? [{ path: 'slots.tags', code: 'rule' as const, rule: 'at_most_5' }]
        : [];
    const record = {
      ...bulkRecord,
      slots: {
        tags: {
          kind: 'list',
          label: 'Tags',
          min: 0,
          max: 12,
          of: { kind: 'text', label: 'Tag', min: 1, max: 6, pattern: 'slug' },
          default: [],
        },
      },
      refine: rule,
    } as const satisfies ElementRecord;
    const tags = longestSettings(record).slots.tags as string[];
    expect(tags).toHaveLength(12);
    expect(new Set(tags).size).toBe(5);
    expect(tags.slice(0, 6)).toEqual(['wwwww0', 'wwwww1', 'wwwww2', 'wwwww3', 'wwwww4', 'wwwww0']);
    expect(checkRecordSettings(record, longestSettings(record))).toEqual({ ok: true });
  });
});

describe('the shortest sample', () => {
  it('holds the fewest items, the first option, the first date and links unset unless required', () => {
    const slots = shortestSettings(syntheticRecord).slots;
    expect(slots.items).toEqual(['W']);
    expect(slots.people).toEqual([]);
    expect(slots.mode).toBe('a');
    expect(slots.when).toBe('1900-01-01');
    expect(slots.site).toBe('');
    expect(slots.must).toBe('https://example.com/');
    expect(slots.flag).toBe(false);
    expect(slots.slug).toBe('');
    expect(slots.line).toBe('W');
  });

  it('gives a required link the shortest value its first allowed scheme gives', () => {
    const base = { kind: 'link', label: 'L', required: true } as const;
    const shortest = (field: LinkField & { schemes?: readonly LinkScheme[] }): unknown =>
      shortestSettings({
        ...bulkRecord,
        slots: { l: { ...base, ...field, default: '' } },
      }).slots.l;
    expect(shortest({})).toBe('https://example.com/');
    expect(shortest({ schemes: ['http'] })).toBe('http://example.com/');
    expect(shortest({ schemes: ['mailto'] })).toBe('mailto:w@example.com');
    expect(shortest({ schemes: ['tel'] })).toBe('tel:+111');
    for (const schemes of [['https'], ['http'], ['mailto'], ['tel']] as const) {
      expect(linkOk(shortest({ schemes }) as string, { schemes })).toBe(true);
    }
  });
});

describe('a link sample', () => {
  const schemeSets: readonly (readonly LinkScheme[])[] = [
    ['https'],
    ['http'],
    ['mailto'],
    ['tel'],
    ['https', 'http', 'mailto', 'tel'],
  ];

  it('is exactly its stated length and passes linkOk, for every scheme and every maximum from 32 to 2,048', () => {
    for (const schemes of schemeSets) {
      for (let max = 32; max <= 2048; max += max < 300 ? 1 : 97) {
        const field: LinkField = { schemes, max };
        const sample = longestSettings({
          ...bulkRecord,
          slots: { l: { kind: 'link', label: 'L', schemes, max, default: '' } },
        }).slots.l as string;
        const scheme = (['https', 'http', 'mailto', 'tel'] as const).find((s) =>
          schemes.includes(s),
        );
        const stated = {
          https: Math.min(max, 120),
          http: Math.min(max, 120),
          mailto: Math.min(max, 261),
          tel: Math.min(max, 37),
        }[scheme as LinkScheme];
        expect(sample.length, `${scheme} at ${max}`).toBe(stated);
        expect(linkOk(sample, field), `${scheme} at ${max}: ${sample}`).toBe(true);
      }
    }
  });

  it('is deterministic', () => {
    expect(randomSettings(syntheticRecord, 7)).toEqual(randomSettings(syntheticRecord, 7));
    expect(randomSettings(syntheticRecord, 7)).not.toEqual(randomSettings(syntheticRecord, 8));
  });
});

describe('random settings', () => {
  it('name some tokens and not others, each with a valid value of its type', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 40; seed++) {
      const settings = randomSettings(syntheticRecord, seed);
      for (const name of Object.keys(settings.tokens)) seen.add(name);
      expect(checkRecordSettings(syntheticRecord, settings)).toEqual({ ok: true });
    }
    expect(seen.size).toBe(Object.keys(syntheticRecord.tokens).length);
    expect(Object.keys(randomSettings(syntheticRecord, 1).tokens).length).toBeLessThan(
      Object.keys(syntheticRecord.tokens).length + 1,
    );
  });

  it('hold the text a person might write: emoji, CJK, accents, quotes, backslashes and markup', () => {
    const text = JSON.stringify(
      Array.from(
        { length: 60 },
        (_, seed) => randomSettings(records['content/blog-post-list@1'], seed + 1).slots,
      ),
    );
    for (const piece of ['👍🏽', '日本語', 'Crème', 'back\\\\slash', '<b>&amp;</b>', '"quoted"']) {
      expect(text, piece).toContain(piece.replace(/"/g, '\\"'));
    }
  });

  it('fit every record, for 100 seeds', () => {
    for (const record of allRecords) {
      for (let seed = 1; seed <= 100; seed++) {
        expect(
          checkRecordSettings(record, randomSettings(record, seed)),
          `${record.key} seed ${seed}`,
        ).toEqual({ ok: true });
      }
    }
  });

  it('never hold the tag the blog reserves, however the generator draws, nor do the other samples', () => {
    const blog = records['content/blog-post-list@1'];
    const tagsOf = (settings: { slots: { [name: string]: unknown } }) =>
      (settings.slots.posts as { tags: string[] }[]).flatMap((post) => post.tags);
    for (let seed = 1; seed <= 500; seed++) {
      expect(tagsOf(randomSettings(blog, seed)), `seed ${seed}`).not.toContain('all');
    }
    for (const settings of [defaultSettings(blog), longestSettings(blog), shortestSettings(blog)]) {
      expect(tagsOf(settings)).not.toContain('all');
    }
    // The guard itself: the one slug it changes, changed to another slug, and nothing else touched.
    expect(unreservedSlug('all')).toBe('al0');
    expect(unreservedSlug('al1')).toBe('al1');
    expect(unreservedSlug('allo')).toBe('allo');
  });

  it('can pass 32 KB for a record that allows it, and can stay under', () => {
    const sizes = Array.from({ length: 40 }, (_, seed) =>
      jsonbTextBytes(randomSettings(bulkRecord, seed + 1)),
    );
    expect(sizes.some((size) => size > 32_768)).toBe(true);
    expect(sizes.some((size) => size <= 32_768)).toBe(true);
  });
});
