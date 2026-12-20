import { describe, expect, it } from 'vitest';
import { allRecords } from '../records/index.ts';
import { syntheticRecord } from './fixtures/index.ts';
import { linksOf } from './links-of.ts';
import { defaultSettings, longestSettings, randomSettings } from './samples.ts';
import type { ElementRecord } from './types.ts';

/** A record with links in a group, in a list of groups and at the top, to see the order they are read in. */
const nested: ElementRecord = {
  ...syntheticRecord,
  key: 'test/links',
  slots: {
    first: { kind: 'link', label: 'First', default: '' },
    boxes: {
      kind: 'list',
      label: 'Boxes',
      min: 0,
      max: 4,
      of: {
        kind: 'group',
        label: 'Box',
        fields: {
          label: { kind: 'text', label: 'Label', min: 1, max: 10 },
          href: { kind: 'link', label: 'Address' },
          me: { kind: 'profile_link', label: 'Me' },
        },
      },
      default: [],
    },
    door: {
      kind: 'group',
      label: 'Door',
      fields: { href: { kind: 'link', label: 'Door address' } },
      default: { href: '' },
    },
    last: { kind: 'profile_link', label: 'Last', default: '' },
  },
  words: [],
  refine: () => [],
};

describe('linksOf', () => {
  it('gives nothing for an empty value, a value the renderer refuses, or a value that is not text', () => {
    const slots = {
      site: '',
      mail: 'mailto:not-an-address',
      phone: 'javascript:alert(1)',
      must: 'https://example.com',
      profile: 'mailto:roar@gummysaurus.example',
    };
    expect(linksOf(syntheticRecord, slots)).toEqual([]);
    expect(
      linksOf(syntheticRecord, { site: 1, mail: null, phone: {}, must: ['https://a.example/'] }),
    ).toEqual([]);
    expect(linksOf(syntheticRecord, {})).toEqual([]);
  });

  it('checks an address against its own field: a mail field takes only a mailto address', () => {
    expect(
      linksOf(syntheticRecord, {
        site: 'https://example.com/',
        mail: 'https://example.com/mail',
        phone: 'tel:+44-20-7946-0000',
        profile: 'mailto:a@example.com',
      }),
    ).toEqual([
      { href: 'https://example.com/', profile: false },
      { href: 'tel:+44-20-7946-0000', profile: false },
    ]);
  });

  it('says a profile link is one, and a link is not', () => {
    expect(
      linksOf(syntheticRecord, {
        site: 'https://example.com/a',
        profile: 'https://example.com/me',
      }),
    ).toEqual([
      { href: 'https://example.com/a', profile: false },
      { href: 'https://example.com/me', profile: true },
    ]);
  });

  it('gives an address once, at its first place, as a profile link when any place is one', () => {
    const same = 'https://example.com/same';
    expect(linksOf(syntheticRecord, { site: same, profile: same })).toEqual([
      { href: same, profile: true },
    ]);
    expect(linksOf(syntheticRecord, { site: same, must: same })).toEqual([
      { href: same, profile: false },
    ]);
  });

  it('reads the slots in the record’s order, a group’s fields in theirs and a list’s items in order', () => {
    const slots = {
      // The values are given in a different order from the record's declaration.
      last: 'https://example.com/last',
      door: { href: 'https://example.com/door' },
      boxes: [
        { label: 'a', me: 'https://example.com/a-me', href: 'https://example.com/a' },
        { label: 'b', href: 'https://example.com/b', me: '' },
        { label: 'c', href: 'https://example.com/a', me: 'https://example.com/c-me' },
      ],
      first: 'https://example.com/first',
    };
    expect(linksOf(nested, slots).map((link) => link.href)).toEqual([
      'https://example.com/first',
      'https://example.com/a',
      'https://example.com/a-me',
      'https://example.com/b',
      'https://example.com/c-me',
      'https://example.com/door',
      'https://example.com/last',
    ]);
  });

  it('ignores a group, a list or an item that is not what the record says', () => {
    expect(
      linksOf(nested, {
        boxes: 'https://example.com/a',
        door: ['https://example.com/door'],
      }),
    ).toEqual([]);
    expect(
      linksOf(nested, { boxes: [null, 3, 'x', [], { href: 'https://example.com/ok' }] }),
    ).toEqual([{ href: 'https://example.com/ok', profile: false }]);
    expect(linksOf(nested, { door: { constructor: 'https://example.com/' } })).toEqual([]);
  });

  it('gives the divider no address and every record’s defaults only what they set', () => {
    const divider = allRecords.find((record) => record.key === 'decorations/divider-lace-ribbon');
    expect(divider).toBeDefined();
    for (const record of allRecords) {
      const links = linksOf(record, defaultSettings(record).slots);
      if (record === divider) expect(links).toEqual([]);
      expect(new Set(links.map((link) => link.href)).size).toBe(links.length);
    }
  });

  it('finds addresses in the longest samples of the records that have link slots', () => {
    const contact = allRecords.find(
      (record) => record.key === 'social/contact-bullet-row-envelope',
    );
    expect(contact).toBeDefined();
    const links = linksOf(
      contact as ElementRecord,
      longestSettings(contact as ElementRecord).slots,
    );
    expect(links.some((link) => link.profile)).toBe(true);
    expect(links.some((link) => link.href.startsWith('mailto:') && !link.profile)).toBe(true);
  });

  it('never throws on random settings', () => {
    for (const record of allRecords) {
      for (let seed = 1; seed <= 5; seed++) {
        expect(() => linksOf(record, randomSettings(record, seed).slots)).not.toThrow();
      }
    }
  });
});
