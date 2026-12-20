import type { ElementRecord } from '../types.ts';

/**
 * Records made for tests, not for the library: `syntheticRecord` holds every token type and every field kind, so
 * the validator's every code can be tried at the right path; `bulkRecord` can hold more than 32 KB, so the size
 * limit can be tried against the database with random settings. Neither is in the registry.
 */

const source = {
  kind: 'source',
  site: 'example.com',
  url: 'https://example.com/',
  note: 'A made-up page, for tests.',
} as const;

export const syntheticRecord: ElementRecord = {
  key: 'test/synthetic',
  version: 1,
  name: 'Synthetic',
  summary: 'Every token type and every field kind, for the validator\u2019s tests.',
  kinds: ['for_visitors', 'for_you'],
  defaultKind: 'for_visitors',
  tokens: {
    '--ik-colour': { type: 'colour', label: 'Colour', default: '#ffffff' },
    '--ik-length': { type: 'length', label: 'Length', default: '10px', nonNegative: true },
    '--ik-signed': { type: 'length', label: 'Signed length', default: '-2px' },
    '--ik-time': { type: 'time', label: 'Time', default: '0.5s', minMs: 100, maxMs: 2000 },
    '--ik-number': { type: 'number', label: 'Number', default: '2.5', min: 0, max: 10 },
    '--ik-whole': {
      type: 'number',
      label: 'Whole number',
      default: '3',
      min: 1,
      max: 5,
      integer: true,
    },
    '--ik-font': { type: 'font', label: 'Font', default: 'Georgia, serif' },
    '--ik-keyword': {
      type: 'keyword',
      label: 'Keyword',
      default: 'solid',
      options: ['solid', 'dashed'],
    },
    '--ik-choice': {
      type: 'choice',
      label: 'Choice',
      default: 'one',
      options: [
        { name: 'one', label: 'One', value: '"\\2665"' },
        { name: 'two', label: 'Two', value: '"\\2605"' },
      ],
    },
  },
  slots: {
    line: { kind: 'text', label: 'Line', min: 1, max: 20, default: 'Hello' },
    slug: { kind: 'text', label: 'Slug', min: 0, max: 20, pattern: 'slug', default: 'a-b' },
    story: { kind: 'long_text', label: 'Story', min: 0, max: 100, default: 'Once upon a time' },
    count: { kind: 'number', label: 'Count', min: 0, max: 10, integer: true, default: 3 },
    ratio: { kind: 'number', label: 'Ratio', min: 0, max: 1, default: 0.5 },
    flag: { kind: 'boolean', label: 'Flag', default: false },
    mode: {
      kind: 'choice',
      label: 'Mode',
      options: [
        { name: 'a', label: 'A' },
        { name: 'b', label: 'B' },
      ],
      default: 'a',
    },
    when: { kind: 'date', label: 'When', default: '2026-12-19' },
    site: { kind: 'link', label: 'Site', default: '' },
    mail: { kind: 'link', label: 'Mail', schemes: ['mailto'], max: 80, default: '' },
    phone: { kind: 'link', label: 'Phone', schemes: ['tel'], default: '' },
    must: { kind: 'link', label: 'Must', required: true, default: 'https://example.com/' },
    profile: { kind: 'profile_link', label: 'Profile', default: '' },
    items: {
      kind: 'list',
      label: 'Items',
      min: 1,
      max: 3,
      of: { kind: 'text', label: 'Item', min: 1, max: 5 },
      default: ['a'],
    },
    people: {
      kind: 'list',
      label: 'People',
      min: 0,
      max: 3,
      of: {
        kind: 'group',
        label: 'Person',
        fields: {
          name: { kind: 'text', label: 'Name', min: 1, max: 10 },
          tags: {
            kind: 'list',
            label: 'Tags',
            min: 0,
            max: 2,
            of: { kind: 'text', label: 'Tag', min: 1, max: 5 },
          },
        },
      },
      default: [],
    },
    box: {
      kind: 'group',
      label: 'Box',
      fields: {
        a: { kind: 'text', label: 'A', min: 0, max: 5 },
        b: { kind: 'number', label: 'B', min: 0, max: 5 },
      },
      default: { a: '', b: 0 },
    },
  },
  words: ['line', 'story', 'items[]', 'people[].name', 'people[].tags[]', 'box.a', 'site', 'mail'],
  behaviour: false,
  refine: (slots) =>
    slots.line === 'forbidden' ? [{ path: 'slots.line', code: 'rule', rule: 'not_forbidden' }] : [],
  provenance: 'common-pattern',
  sources: [source],
  kit: { commit: '0'.repeat(40), path: 'components/test/synthetic' },
};

export const bulkRecord: ElementRecord = {
  key: 'test/bulk',
  version: 1,
  name: 'Bulk',
  summary: 'A list of long texts that can pass 32 KB, for the size limit\u2019s tests.',
  kinds: ['for_visitors'],
  defaultKind: 'for_visitors',
  tokens: {},
  slots: {
    posts: {
      kind: 'list',
      label: 'Posts',
      min: 0,
      max: 100,
      of: { kind: 'long_text', label: 'Post', min: 1, max: 600 },
      default: ['x'],
    },
  },
  words: ['posts[]'],
  behaviour: false,
  provenance: 'common-pattern',
  sources: [source],
  kit: { commit: '0'.repeat(40), path: 'components/test/bulk' },
};
