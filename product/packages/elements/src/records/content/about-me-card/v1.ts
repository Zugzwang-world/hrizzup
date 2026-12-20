import type { ElementRecord } from '../../../contract/types.ts';

export const record = {
  key: 'content/about-me-card',
  version: 1,
  name: 'About me card',
  summary:
    'A bubbly profile card with a drawn avatar, quick facts on notebook lines, interest chips and link buttons.',
  kinds: ['for_visitors'],
  defaultKind: 'for_visitors',
  tokens: {
    '--ik-font': {
      type: 'font',
      label: 'body font',
      default: '"Trebuchet MS", Tahoma, sans-serif',
    },
    '--ik-display-font': {
      type: 'font',
      label: 'name and title font',
      default: '"Comic Sans MS", "Comic Neue", "Chalkboard SE", cursive',
    },
    '--ik-bg': {
      type: 'colour',
      label: 'card background',
      default: '#fffdf5',
    },
    '--ik-text': {
      type: 'colour',
      label: 'text colour',
      default: '#2d2347',
    },
    '--ik-accent': {
      type: 'colour',
      label: 'name, labels and link buttons',
      default: '#d6336c',
    },
    '--ik-accent-2': {
      type: 'colour',
      label: 'secondary accent (tag, chips, dashed box)',
      default: '#6a4cc9',
    },
    '--ik-border': {
      type: 'colour',
      label: 'outline colour',
      default: '#2d2347',
    },
    '--ik-bar-from': {
      type: 'colour',
      label: 'title bar gradient start',
      default: '#ff8fc2',
    },
    '--ik-bar-to': {
      type: 'colour',
      label: 'title bar gradient end',
      default: '#7b5cf0',
    },
    '--ik-chip-bg': {
      type: 'colour',
      label: 'interest chip background',
      default: '#e4dcff',
    },
    '--ik-shadow': {
      type: 'colour',
      label: 'hard drop-shadow colour',
      default: '#2d2347',
    },
  },
  slots: {
    // Fixed in version 1: the avatar drawing (no image slot exists yet), the bar's dots, the chips' label "Interests".
    title: {
      kind: 'text',
      label: 'Title bar',
      min: 1,
      max: 40,
      default: '~*~ about me ~*~',
    },
    avatar_label: {
      kind: 'text',
      label: 'What the drawing shows',
      min: 1,
      max: 120,
      default: 'Drawing of Pim with a green bob haircut and round glasses',
    },
    caption: {
      kind: 'text',
      label: 'Caption under the drawing',
      min: 0,
      max: 60,
      default: 'me, drawn by me (badly)',
    },
    name: {
      kind: 'text',
      label: 'Name',
      min: 1,
      max: 60,
      default: 'Pim Okonkwo-Reyes',
    },
    pronouns: {
      kind: 'text',
      label: 'Pronouns',
      min: 0,
      max: 20,
      default: 'she/her',
    },
    tagline: {
      kind: 'text',
      label: 'Tagline',
      min: 0,
      max: 120,
      default: 'collector of bottle caps, sleeper of buses',
    },
    facts: {
      kind: 'list',
      label: 'Quick facts',
      min: 0,
      max: 8,
      of: {
        kind: 'group',
        label: 'Fact',
        fields: {
          label: {
            kind: 'text',
            label: 'Label',
            min: 1,
            max: 12,
          },
          value: {
            kind: 'text',
            label: 'Value',
            min: 1,
            max: 60,
          },
        },
      },
      default: [
        {
          label: 'age',
          value: '19 and three-quarters',
        },
        {
          label: 'from',
          value: 'a town with one roundabout',
        },
        {
          label: 'sign',
          value: 'virgo (rising: snack)',
        },
        {
          label: 'mood',
          value: 'cosy, slightly caffeinated',
        },
      ],
    },
    blurb: {
      kind: 'long_text',
      label: 'About you',
      min: 0,
      max: 600,
      default:
        "Hi!! I make tiny comics, trade stickers by post and fix other people's broken radios. This is my corner of the web. Sign the guestbook, steal a button, stay as long as you like.",
    },
    interests: {
      kind: 'list',
      label: 'Interests',
      min: 0,
      max: 12,
      of: {
        kind: 'text',
        label: 'Interest',
        min: 1,
        max: 30,
      },
      default: ['zines', 'radios', 'night buses', 'soup', 'pixel art'],
    },
    links: {
      kind: 'list',
      label: 'Link buttons',
      min: 0,
      max: 6,
      of: {
        kind: 'group',
        label: 'Link',
        fields: {
          label: {
            kind: 'text',
            label: 'Text',
            min: 1,
            max: 30,
          },
          href: {
            kind: 'link',
            label: 'Address',
          },
        },
      },
      default: [
        {
          label: 'guestbook',
          href: '',
        },
        {
          label: 'my comics',
          href: '',
        },
        {
          label: 'say hi',
          href: '',
        },
      ],
    },
  },
  words: [
    'title',
    'avatar_label',
    'caption',
    'name',
    'pronouns',
    'tagline',
    'facts[].label',
    'facts[].value',
    'blurb',
    'interests[]',
    'links[].label',
  ],
  behaviour: false,
  provenance: 'common-pattern',
  sources: [
    {
      kind: 'seen_on',
      site: 'detondev.neocities.org',
      url: 'https://detondev.neocities.org/',
      note: "Short first-person greeting and note about the site's history.",
    },
    {
      kind: 'seen_on',
      site: 'devils.gay',
      url: 'https://devils.gay/',
      note: "Welcome paragraph describing the site's purpose.",
    },
    {
      kind: 'seen_on',
      site: 'emreed.net',
      url: 'https://emreed.net/',
      note: 'Portrait, short bio paragraph.',
    },
    {
      kind: 'seen_on',
      site: 'jadeeverstone.com',
      url: 'https://jadeeverstone.com/',
      note: 'Greeting from the artist introducing themselves as illustrator and comic maker.',
    },
    {
      kind: 'seen_on',
      site: 'koy.fish',
      url: 'https://koy.fish/',
      note: 'Short bio of the illustrator.',
    },
    {
      kind: 'seen_on',
      site: 'linwood.neocities.org',
      url: 'https://linwood.neocities.org/',
      note: "Welcome heading with 'what's going on here?' subheading and intro paragraph.",
    },
  ],
  kit: {
    commit: '5a9d1d51cc42a4b57631ddfab36861b6f587a9cf',
    path: 'components/content/about-me-card',
  },
} as const satisfies ElementRecord;
