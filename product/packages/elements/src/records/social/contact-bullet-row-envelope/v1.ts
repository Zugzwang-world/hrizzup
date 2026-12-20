import type { ElementRecord } from '../../../contract/types.ts';

export const record = {
  key: 'social/contact-bullet-row-envelope',
  version: 1,
  name: 'Contact row with envelope',
  summary:
    'Six bullet-separated links to socials and a shop in one wrapping row, plus an email line with an envelope icon that opens on hover.',
  kinds: ['for_visitors'],
  defaultKind: 'for_visitors',
  tokens: {
    '--ik-font': {
      type: 'font',
      label: 'monospace type for everything',
      default: '"Courier New", Courier, monospace',
    },
    '--ik-paper': {
      type: 'colour',
      label: 'card background',
      default: '#fff8e6',
    },
    '--ik-ink': {
      type: 'colour',
      label: 'text, border and shadow colour',
      default: '#3b1d4a',
    },
    '--ik-link': {
      type: 'colour',
      label: 'link colour',
      default: '#3b1d4a',
    },
    '--ik-link-hover': {
      type: 'colour',
      label: 'link hover and current colour',
      default: '#ff3d7f',
    },
    '--ik-bullet': {
      type: 'colour',
      label: 'bullet and hover fill colour',
      default: '#ff5d8f',
    },
    '--ik-envelope': {
      type: 'colour',
      label: 'envelope body and address chip',
      default: '#ffd23f',
    },
    '--ik-envelope-flap': {
      type: 'colour',
      label: 'envelope flap',
      default: '#ffb300',
    },
    '--ik-open-time': {
      type: 'time',
      label: 'envelope opening speed',
      default: '0.35s',
      minMs: 0,
      maxMs: 2000,
    },
  },
  slots: {
    // The email is stored as a mailto: address and shown as the address without "mailto:". The envelope drawing is fixed.
    title: {
      kind: 'text',
      label: 'Heading',
      min: 1,
      max: 40,
      default: 'find me elsewhere',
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
            max: 30,
          },
          href: {
            kind: 'profile_link',
            label: 'Address',
          },
        },
      },
      default: [
        {
          label: 'the shop',
          href: '',
        },
        {
          label: 'sketchbook',
          href: '',
        },
        {
          label: 'chirps',
          href: '',
        },
        {
          label: 'snapshots',
          href: '',
        },
        {
          label: 'reels & clips',
          href: '',
        },
        {
          label: 'monthly letter',
          href: '',
        },
      ],
    },
    mail_lead: {
      kind: 'text',
      label: 'Words before the email',
      min: 0,
      max: 40,
      default: 'drop a line:',
    },
    email: {
      kind: 'link',
      label: 'Email address',
      schemes: ['mailto'],
      max: 261,
      default: 'mailto:roar@gummysaurus.example',
    },
  },
  words: ['title', 'links[].label', 'mail_lead', 'email'],
  behaviour: false,
  provenance: 'observed',
  sources: [
    {
      kind: 'source',
      site: 'plasticdino.net',
      url: 'https://plasticdino.net/',
      note: 'A horizontal line of six bullet-separated text links to social profiles and a shop, with an email line marked by a small envelope icon.',
    },
  ],
  kit: {
    commit: '08e5b103c4274ad6b484fb1ab665cbbca6f38b04',
    path: 'components/social/contact-bullet-row-envelope',
  },
} as const satisfies ElementRecord;
