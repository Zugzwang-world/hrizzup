import type { ElementRecord } from '../../../contract/types.ts';

export const record = {
  key: 'decorations/divider-lace-ribbon',
  version: 1,
  name: 'Lace and ribbon dividers',
  summary:
    'Five stationery dividers - scalloped lace, eyelet, satin bow, picot trim, daisy chain - as recolourable masks.',
  kinds: ['for_visitors'],
  defaultKind: 'for_visitors',
  tokens: {
    '--ik-ink': {
      type: 'colour',
      label: 'lace or ribbon colour',
      default: '#c98795',
    },
    '--ik-ink-2': {
      type: 'colour',
      label: 'ribbon edge and bow colour',
      default: '#8c4a5e',
    },
    '--ik-shape': {
      type: 'choice',
      label: 'mask tile (inline SVG)',
      default: 'scallop',
      options: [
        {
          name: 'scallop',
          label: 'Scalloped lace',
          value:
            "url(\"data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 7'><path fill-rule='evenodd' d='M0 0h20v1.5h-20zM0 1.5A5 5 0 0 0 10 1.5A5 5 0 0 0 20 1.5zM4 3.4a1 1 0 1 0 2 0a1 1 0 1 0 -2 0zM14 3.4a1 1 0 1 0 2 0a1 1 0 1 0 -2 0z'/></svg>\")",
        },
        {
          name: 'eyelet',
          label: 'Eyelet',
          value:
            "url(\"data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 8'><path fill-rule='evenodd' d='M0 1h16v6h-16zM6 4a2 2 0 1 0 4 0a2 2 0 1 0 -4 0zM-2 4a2 2 0 1 0 4 0a2 2 0 1 0 -4 0zM14 4a2 2 0 1 0 4 0a2 2 0 1 0 -4 0z'/></svg>\")",
        },
        {
          name: 'picot',
          label: 'Picot trim',
          value:
            "url(\"data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 5'><path d='M0 0h12v1h-12z'/><circle cx='2.5' cy='2.6' r='1.5'/><circle cx='8.5' cy='2.6' r='1.5'/></svg>\")",
        },
        {
          name: 'daisy',
          label: 'Daisy chain',
          value:
            "url(\"data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 10'><path d='M0 4.6h20v0.8h-20z'/><circle cx='10' cy='2.4' r='2.4'/><circle cx='10' cy='7.6' r='2.4'/><circle cx='7.4' cy='5' r='2.4'/><circle cx='12.6' cy='5' r='2.4'/></svg>\")",
        },
      ],
    },
    '--ik-tile-w': {
      type: 'length',
      label: 'width of one repeat',
      default: '40px',
      nonNegative: true,
    },
    '--ik-tile-h': {
      type: 'length',
      label: 'height of one repeat and of the divider',
      default: '14px',
      nonNegative: true,
    },
    '--ik-width': {
      type: 'length',
      label: 'divider width',
      default: 'min(100%, 440px)',
      nonNegative: true,
    },
    '--ik-gap': {
      type: 'length',
      label: 'space above and below',
      default: '14px',
      nonNegative: true,
    },
  },
  slots: {
    // No words: the kit's demo letter around the divider is not part of the element.
    variant: {
      kind: 'choice',
      label: 'Style',
      options: [
        {
          name: 'scallop',
          label: 'Scalloped lace',
        },
        {
          name: 'eyelet',
          label: 'Eyelet',
        },
        {
          name: 'bow',
          label: 'Satin bow',
        },
        {
          name: 'picot',
          label: 'Picot trim',
        },
        {
          name: 'daisy',
          label: 'Daisy chain',
        },
      ],
      default: 'scallop',
    },
  },
  words: [],
  behaviour: false,
  provenance: 'common-pattern',
  sources: [
    {
      kind: 'seen_on',
      site: 'dreamy.neocities.org',
      url: 'https://dreamy.neocities.org/',
      note: 'Lace overlays and butterfly dividers and tiles drawn from a coordinated asset set.',
    },
    {
      kind: 'seen_on',
      site: 'starry-knight.neocities.org',
      url: 'https://starry-knight.neocities.org/',
      note: 'Three lily-of-the-valley divider graphics.',
    },
    {
      kind: 'seen_on',
      site: 'braigwen.neocities.org',
      url: 'https://braigwen.neocities.org/',
      note: 'Blue floral GIF dividers top and bottom.',
    },
    {
      kind: 'seen_on',
      site: 'gyarutobii.neocities.org',
      url: 'https://gyarutobii.neocities.org/',
      note: 'Pink rose divider flanking the tagline.',
    },
  ],
  kit: {
    commit: '08e5b103c4274ad6b484fb1ab665cbbca6f38b04',
    path: 'components/decorations/divider-lace-ribbon',
  },
} as const satisfies ElementRecord;
