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
} from './samples.ts';
import { jsonbTextBytes } from './size.ts';
import type { ElementRecord, LinkScheme } from './types.ts';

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

  it('holds a slug of wwwwwwwwww- with no hyphen at either end', () => {
    const tags = (
      (
        longestSettings(records['content/blog-post-list@1']).slots.posts as { tags: string[] }[]
      )[0] as { tags: string[] }
    ).tags;
    expect(tags).toHaveLength(4);
    for (const tag of tags) {
      expect(tag).toHaveLength(20);
      expect(tag).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
    expect(tags[0]).toBe('wwwwwwwwww-wwwwwwwwww'.slice(0, 20).replace(/-$/, 'w'));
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

  it('can pass 32 KB for a record that allows it, and can stay under', () => {
    const sizes = Array.from({ length: 40 }, (_, seed) =>
      jsonbTextBytes(randomSettings(bulkRecord, seed + 1)),
    );
    expect(sizes.some((size) => size > 32_768)).toBe(true);
    expect(sizes.some((size) => size <= 32_768)).toBe(true);
  });
});
