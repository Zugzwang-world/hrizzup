import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { KIT_ROOT } from '../../scripts/copies.ts';
import { checkRecordSettings } from '../contract/check.ts';
import { cssValueOk } from '../contract/css-value.ts';
import {
  defaultSettings,
  defaultTokens,
  longestSettings,
  shortestSettings,
} from '../contract/samples.ts';
import type { ElementRecord, Field, Kind } from '../contract/types.ts';
import { wordField } from '../contract/words.ts';
import { allRecords, findRecord, records, versionKey } from './index.ts';

const KEY = /^[a-z0-9]+(-[a-z0-9]+)*\/[a-z0-9]+(-[a-z0-9]+)*$/;
const TOKEN_NAME = /^--ik-[a-z0-9]+(-[a-z0-9]+)*$/;
const SLOT_NAME = /^[a-z][a-z0-9_]{0,39}$/;
const OPTION_NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const KINDS: readonly Kind[] = ['for_visitors', 'with_visitors', 'for_you'];

/** Every field of a tree, with the path it sits at. */
function fieldsOf(field: Field, path: string): [string, Field][] {
  const out: [string, Field][] = [[path, field]];
  if (field.kind === 'list') out.push(...fieldsOf(field.of, `${path}[]`));
  if (field.kind === 'group') {
    for (const [name, inner] of Object.entries(field.fields))
      out.push(...fieldsOf(inner, `${path}.${name}`));
  }
  return out;
}

const allFields = (record: ElementRecord): [string, Field][] =>
  Object.entries(record.slots).flatMap(([name, slot]) => fieldsOf(slot, name));

/** T1 and T2: every record keeps the rules of design 6.2, and its defaults pass. */
describe.each(
  allRecords.map((record) => [versionKey(record.key, record.version), record] as const),
)('%s', (name, record) => {
  it('has a key, a version and a place in the registry (rule 1)', () => {
    expect(record.key).toMatch(KEY);
    expect(record.key.length).toBeLessThanOrEqual(100);
    expect(record.key.startsWith('custom/')).toBe(false);
    expect(Number.isInteger(record.version) && record.version >= 1 && record.version <= 9999).toBe(
      true,
    );
    expect(name).toBe(`${record.key}@${record.version}`);
    expect(findRecord(record.key, record.version)).toBe(record);
    expect(existsSync(join(KIT_ROOT, record.key, `v${record.version}`, 'kit.json'))).toBe(true);
  });

  it('has kinds: a non-empty list without repeats, with the default in it, and data exactly for with_visitors (rule 2)', () => {
    expect(record.kinds.length).toBeGreaterThan(0);
    expect(new Set(record.kinds).size).toBe(record.kinds.length);
    for (const kind of record.kinds) expect(KINDS).toContain(kind);
    expect(record.kinds).toContain(record.defaultKind);
    expect(record.kinds[0]).toBe(record.defaultKind);
    expect(record.data !== undefined).toBe(record.kinds.includes('with_visitors'));
  });

  it('has at most 40 tokens with allowed names, labels and types (rule 3 and 4)', () => {
    const tokens = Object.entries(record.tokens);
    expect(tokens.length).toBeLessThanOrEqual(40);
    for (const [token, spec] of tokens) {
      expect(token, token).toMatch(TOKEN_NAME);
      expect(token.length, token).toBeLessThanOrEqual(48);
      expect(spec.label, token).not.toBe('');
      if (spec.type === 'time') {
        expect(spec.minMs, token).toBeLessThanOrEqual(spec.maxMs);
        expect(spec.minMs, token).toBeGreaterThanOrEqual(0);
      }
      if (spec.type === 'number') expect(spec.min, token).toBeLessThanOrEqual(spec.max);
      if (spec.type === 'choice') {
        const names = spec.options.map((option) => option.name);
        expect(names.length, token).toBeGreaterThanOrEqual(2);
        expect(new Set(names).size, token).toBe(names.length);
        for (const option of spec.options) {
          expect(option.name, token).toMatch(OPTION_NAME);
          expect(option.name.length, token).toBeLessThanOrEqual(40);
          expect(option.label, token).not.toBe('');
          expect(option.value, token).not.toBe('');
        }
        // The default is an option's name, and a choice exists because a value can't pass the database's check.
        expect(names, token).toContain(spec.default);
        expect(
          spec.options.some((option) => !cssValueOk(option.value)),
          `${token} needs to be a choice`,
        ).toBe(true);
        for (const option of spec.options)
          expect(cssValueOk(option.name), `${token} ${option.name}`).toBe(true);
      } else {
        expect(cssValueOk(spec.default), `${token} default`).toBe(true);
      }
    }
  });

  it('has at most 60 slots with allowed names, plain labels and limits inside their ranges (rule 5)', () => {
    expect(Object.keys(record.slots).length).toBeLessThanOrEqual(60);
    for (const [path, field] of allFields(record)) {
      const nameOf = path.split(/[.[\]]+/).filter(Boolean);
      for (const part of nameOf) expect(part, path).toMatch(SLOT_NAME);
      expect(field.label, path).not.toBe('');
      expect(field.label.length, path).toBeLessThanOrEqual(60);
      expect(field.label, path).toMatch(/^[A-Z0-9]/);
      switch (field.kind) {
        case 'text':
          expect(0 <= field.min && field.min <= field.max && field.max <= 300, path).toBe(true);
          break;
        case 'long_text':
          expect(0 <= field.min && field.min <= field.max && field.max <= 5000, path).toBe(true);
          break;
        case 'list':
          expect(0 <= field.min && field.min <= field.max && field.max <= 100, path).toBe(true);
          break;
        case 'number':
          expect(field.min, path).toBeLessThanOrEqual(field.max);
          break;
        case 'link':
          if (field.max !== undefined)
            expect(32 <= field.max && field.max <= 2048, path).toBe(true);
          break;
        case 'choice': {
          const names = field.options.map((option) => option.name);
          expect(names.length, path).toBeGreaterThanOrEqual(2);
          expect(new Set(names).size, path).toBe(names.length);
          for (const option of field.options) {
            expect(option.name, path).toMatch(OPTION_NAME);
            expect(option.name.length, path).toBeLessThanOrEqual(40);
            expect(option.label, path).not.toBe('');
          }
          break;
        }
        case 'group':
          expect(Object.keys(field.fields).length, path).toBeGreaterThan(0);
          break;
        default:
      }
    }
  });

  it('names, in its words, only slots that hold text, once each (rule 9)', () => {
    expect(new Set(record.words).size).toBe(record.words.length);
    for (const path of record.words) expect(wordField(record, path), path).not.toBeNull();
  });

  it('names, for its behaviour, slots that exist, once each (rule 7)', () => {
    if (record.behaviour === false) return;
    expect(new Set(record.behaviour.config).size).toBe(record.behaviour.config.length);
    for (const slot of record.behaviour.config)
      expect(Object.hasOwn(record.slots, slot), slot).toBe(true);
  });

  it('has at least one source, every address https, as the kit wrote them (rule 10)', () => {
    expect(record.sources.length).toBeGreaterThan(0);
    expect(['observed', 'common-pattern']).toContain(record.provenance);
    for (const source of record.sources) {
      expect(['source', 'seen_on']).toContain(source.kind);
      expect(source.url).toMatch(/^https:\/\/./);
      expect(source.site).not.toBe('');
      expect(source.note).not.toBe('');
    }
  });

  it('names the kit\u2019s commit and its own path there (rule 11)', () => {
    expect(record.kit.commit).toMatch(/^[0-9a-f]{40}$/);
    expect(record.kit.path).toBe(`components/${record.key}`);
  });

  it('has defaults that pass the validator: with no token named, with every token at its default, and in its longest and shortest content (T2)', () => {
    const defaults = defaultSettings(record);
    expect(checkRecordSettings(record, defaults)).toEqual({ ok: true });
    expect(
      checkRecordSettings(record, { tokens: defaultTokens(record), slots: defaults.slots }),
    ).toEqual({ ok: true });
    expect(checkRecordSettings(record, longestSettings(record))).toEqual({ ok: true });
    expect(checkRecordSettings(record, shortestSettings(record))).toEqual({ ok: true });
  });

  it('has a default for every top-level slot, in the kit\u2019s own words and no others', () => {
    for (const [slot, field] of Object.entries(record.slots)) {
      expect(field.default, slot).not.toBeUndefined();
    }
    expect(Object.keys(defaultSettings(record).slots).sort()).toEqual(
      Object.keys(record.slots).sort(),
    );
  });
});

describe('the registry', () => {
  it('holds the first set of eight, each at version 1', () => {
    expect(Object.keys(records).sort()).toEqual([
      'content/about-me-card@1',
      'content/blog-post-list@1',
      'decorations/divider-lace-ribbon@1',
      'navigation/animated-heading-link-boxes@1',
      'navigation/named-rooms-link-hub@1',
      'navigation/sidebar-link-boxes@1',
      'social/contact-bullet-row-envelope@1',
      'widgets/moon-phase@1',
    ]);
    expect(allRecords).toHaveLength(8);
  });

  it('finds a record by key and version, and nothing for a name on the prototype', () => {
    expect(findRecord('widgets/moon-phase', 1)?.name).toBe('Moon phase');
    expect(findRecord('widgets/moon-phase', 2)).toBeUndefined();
    expect(findRecord('constructor', 1)).toBeUndefined();
    expect(findRecord('__proto__', 1)).toBeUndefined();
    expect(findRecord('toString@1', 0)).toBeUndefined();
  });

  it('allows what the design\u2019s table says: the moon for you as well, the rest for visitors only', () => {
    for (const record of allRecords) {
      const expected: readonly Kind[] =
        record.key === 'widgets/moon-phase' ? ['for_visitors', 'for_you'] : ['for_visitors'];
      expect(record.kinds, record.key).toEqual(expected);
      expect(record.defaultKind, record.key).toBe('for_visitors');
    }
  });

  it('gives a behaviour exactly to the moon (its jokes) and the blog (nothing)', () => {
    const behaviours = Object.fromEntries(
      allRecords.map((record) => [record.key, record.behaviour]),
    );
    expect(behaviours).toEqual({
      'content/about-me-card': false,
      'content/blog-post-list': { config: [] },
      'decorations/divider-lace-ribbon': false,
      'navigation/animated-heading-link-boxes': false,
      'navigation/named-rooms-link-hub': false,
      'navigation/sidebar-link-boxes': false,
      'social/contact-bullet-row-envelope': false,
      'widgets/moon-phase': { config: ['jokes'] },
    });
  });
});
