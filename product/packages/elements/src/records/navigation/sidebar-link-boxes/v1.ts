import type { ElementRecord } from '../../../contract/types.ts';

export const record = {
  key: 'navigation/sidebar-link-boxes',
  version: 1,
  name: 'Sidebar link boxes',
  summary:
    'A stack of titled, colour-coded boxes each holding a short list of links, for a personal-site sidebar.',
  kinds: ['for_visitors'],
  defaultKind: 'for_visitors',
  tokens: {
    '--ik-font': {
      type: 'font',
      label: 'font',
      default: '"Trebuchet MS", sans-serif',
    },
    '--ik-box-bg': {
      type: 'colour',
      label: 'box fill',
      default: '#fff0f7',
    },
    '--ik-box-border': {
      type: 'colour',
      label: 'box border and shadow colour',
      default: '#d96aa0',
    },
    '--ik-title-bg': {
      type: 'colour',
      label: 'title bar colour',
      default: '#d96aa0',
    },
    '--ik-title-text': {
      type: 'colour',
      label: 'title text colour',
      default: '#ffffff',
    },
    '--ik-link': {
      type: 'colour',
      label: 'link text colour',
      default: '#7a1f4d',
    },
    '--ik-link-hover-bg': {
      type: 'colour',
      label: 'link hover and current fill',
      default: '#ffd0e5',
    },
    '--ik-bullet': {
      type: 'choice',
      label: 'bullet character',
      default: 'heart',
      options: [
        {
          name: 'heart',
          label: 'Heart ♥',
          value: '"\\2665"',
        },
        {
          name: 'flower',
          label: 'Flower ✿',
          value: '"\\273F"',
        },
        {
          name: 'star',
          label: 'Star ★',
          value: '"\\2605"',
        },
      ],
    },
    '--ik-width': {
      type: 'length',
      label: 'sidebar width',
      default: '210px',
      nonNegative: true,
    },
  },
  slots: {
    // Fixed in version 1: the sidebar's label "Site links".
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
            label: 'Title',
            min: 1,
            max: 40,
          },
          colour: {
            kind: 'choice',
            label: 'Colour',
            options: [
              {
                name: 'pink',
                label: 'Pink',
              },
              {
                name: 'mint',
                label: 'Mint',
              },
              {
                name: 'sun',
                label: 'Sun',
              },
            ],
          },
          links: {
            kind: 'list',
            label: 'Links',
            min: 1,
            max: 10,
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
              },
            },
          },
        },
      },
      default: [
        {
          title: '~ Around Here ~',
          colour: 'pink',
          links: [
            {
              label: 'Front porch',
              href: '',
            },
            {
              label: 'My room',
              href: '',
            },
            {
              label: 'Sticker album',
              href: '',
            },
            {
              label: 'Penpal letters',
              href: '',
            },
          ],
        },
        {
          title: 'Snack Break',
          colour: 'mint',
          links: [
            {
              label: 'Cookie recipes',
              href: '',
            },
            {
              label: 'Tea ratings',
              href: '',
            },
            {
              label: 'Lunchbox doodles',
              href: '',
            },
          ],
        },
        {
          title: 'Cool Friends',
          colour: 'sun',
          links: [
            {
              label: "Pim's moth page",
              href: '',
            },
            {
              label: 'The Button Club',
              href: '',
            },
            {
              label: 'Wren & Wrens',
              href: '',
            },
            {
              label: 'Join the webring!',
              href: '',
            },
          ],
        },
      ],
    },
  },
  words: ['boxes[].title', 'boxes[].links[].label'],
  behaviour: false,
  provenance: 'common-pattern',
  sources: [
    {
      kind: 'seen_on',
      site: 'dimden.neocities.org',
      url: 'https://dimden.neocities.org/',
      note: 'Navigation titled Stars with a warp-star image and links.',
    },
    {
      kind: 'seen_on',
      site: 'freckleskies.neocities.org',
      url: 'https://freckleskies.neocities.org/home',
      note: "Link rows labelled 'local folders:', 'external:' and 'shortcuts:' that read like directory listings.",
    },
    {
      kind: 'seen_on',
      site: 'philia995.neocities.org',
      url: 'https://philia995.neocities.org/',
      note: 'Nav grouped under three labels: sitely, personal and offsite, with sections such as commonplace, collections and film log.',
    },
    {
      kind: 'seen_on',
      site: 'vampirevalentine.neocities.org',
      url: 'https://vampirevalentine.neocities.org/',
      note: 'Three groups labelled me, you, links out; site pages split into about-me versus for-visitor pages.',
    },
    {
      kind: 'seen_on',
      site: '14-4ml.net',
      url: 'https://14-4ml.net/home.html',
      note: 'Left column of ten items (about, music, updates, files, blog, cool sites, guestbook, contact, home, splash), each with a small icon, a lower-case label and a…',
    },
    {
      kind: 'seen_on',
      site: 'antikrist.lol',
      url: 'https://antikrist.lol/',
      note: 'Vertical list of text links to home, about, blog, links, cliques, toybox, shrines, garden, sitemap.',
    },
  ],
  kit: {
    commit: '08e5b103c4274ad6b484fb1ab665cbbca6f38b04',
    path: 'components/navigation/sidebar-link-boxes',
  },
} as const satisfies ElementRecord;
