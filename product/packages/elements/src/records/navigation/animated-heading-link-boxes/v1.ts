import type { ElementRecord } from '../../../contract/types.ts';

export const record = {
  key: 'navigation/animated-heading-link-boxes',
  version: 1,
  name: 'Animated heading link boxes',
  summary:
    'Menu links grouped under pages, shrines and elsewhere headings, each link paired with a tiny CSS-drawn animated friend.',
  kinds: ['for_visitors'],
  defaultKind: 'for_visitors',
  tokens: {
    '--ik-font': {
      type: 'font',
      label: 'font for everything',
      default: '"Comic Sans MS", "Comic Neue", "Chalkboard SE", cursive',
    },
    '--ik-ink': {
      type: 'colour',
      label: 'text and outline colour',
      default: '#5a2640',
    },
    '--ik-box': {
      type: 'colour',
      label: 'box background',
      default: '#fff8f0',
    },
    '--ik-pink': {
      type: 'colour',
      label: 'pages box accent',
      default: '#ff8fb8',
    },
    '--ik-mint': {
      type: 'colour',
      label: 'shrines box accent',
      default: '#8fe3c0',
    },
    '--ik-sky': {
      type: 'colour',
      label: 'elsewhere box accent',
      default: '#9ccfff',
    },
    '--ik-line': {
      type: 'colour',
      label: 'border colour',
      default: '#5a2640',
    },
    '--ik-hover': {
      type: 'colour',
      label: 'hover background',
      default: '#ffe3ee',
    },
    '--ik-speed': {
      type: 'time',
      label: 'base animation beat',
      default: '1.2s',
      minMs: 350,
      maxMs: 10000,
    },
  },
  slots: {
    // Fixed in version 1: the label "Site menu".
    boxes: {
      kind: 'list',
      label: 'Boxes',
      min: 1,
      max: 6,
      of: {
        kind: 'group',
        label: 'Box',
        fields: {
          title: {
            kind: 'text',
            label: 'Heading',
            min: 1,
            max: 30,
          },
          colour: {
            kind: 'choice',
            label: 'Colour',
            options: [
              {
                name: 'pages',
                label: 'Pink',
              },
              {
                name: 'shrines',
                label: 'Mint',
              },
              {
                name: 'away',
                label: 'Sky',
              },
            ],
          },
          links: {
            kind: 'list',
            label: 'Links',
            min: 1,
            max: 8,
            of: {
              kind: 'group',
              label: 'Link',
              fields: {
                label: {
                  kind: 'text',
                  label: 'Text',
                  min: 1,
                  max: 40,
                },
                href: {
                  kind: 'link',
                  label: 'Address',
                },
                icon: {
                  kind: 'choice',
                  label: 'Tiny friend',
                  options: [
                    {
                      name: 'cherry',
                      label: 'Cherry',
                    },
                    {
                      name: 'cup',
                      label: 'Cup',
                    },
                    {
                      name: 'heart',
                      label: 'Heart',
                    },
                    {
                      name: 'star',
                      label: 'Star',
                    },
                    {
                      name: 'cloud',
                      label: 'Cloud',
                    },
                    {
                      name: 'bubble',
                      label: 'Bubble',
                    },
                    {
                      name: 'eye',
                      label: 'Eye',
                    },
                    {
                      name: 'sparkle',
                      label: 'Sparkle',
                    },
                  ],
                },
              },
            },
          },
        },
      },
      default: [
        {
          title: 'pages',
          colour: 'pages',
          links: [
            {
              label: 'home',
              href: '',
              icon: 'cherry',
            },
            {
              label: 'about me',
              href: '',
              icon: 'cup',
            },
            {
              label: 'diary',
              href: '',
              icon: 'heart',
            },
          ],
        },
        {
          title: 'shrines',
          colour: 'shrines',
          links: [
            {
              label: 'star jar',
              href: '',
              icon: 'star',
            },
            {
              label: 'cloud club',
              href: '',
              icon: 'cloud',
            },
            {
              label: 'soda pop',
              href: '',
              icon: 'bubble',
            },
          ],
        },
        {
          title: 'elsewhere',
          colour: 'away',
          links: [
            {
              label: "friends' sites",
              href: '',
              icon: 'eye',
            },
            {
              label: 'my other blog',
              href: '',
              icon: 'sparkle',
            },
            {
              label: 'webring',
              href: '',
              icon: 'cup',
            },
          ],
        },
      ],
    },
  },
  words: ['boxes[].title', 'boxes[].links[].label'],
  behaviour: false,
  provenance: 'observed',
  sources: [
    {
      kind: 'source',
      site: 'vanillamilkshake.neocities.org',
      url: 'https://vanillamilkshake.neocities.org/',
      note: 'Navigation links are grouped under headings for pages, shrines and off-site links, each paired with a tiny animated image.',
    },
  ],
  kit: {
    commit: '08e5b103c4274ad6b484fb1ab665cbbca6f38b04',
    path: 'components/navigation/animated-heading-link-boxes',
  },
} as const satisfies ElementRecord;
