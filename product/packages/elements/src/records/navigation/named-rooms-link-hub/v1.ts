import type { ElementRecord } from '../../../contract/types.ts';

export const record = {
  key: 'navigation/named-rooms-link-hub',
  version: 1,
  name: 'Named rooms link hub',
  summary:
    "Fourteen icon-labelled links sorted into six named rooms of a cutaway house, with a 'you are here' marker.",
  kinds: ['for_visitors'],
  defaultKind: 'for_visitors',
  tokens: {
    '--ik-wall': {
      type: 'colour',
      label: 'house wall colour',
      default: '#fff3d6',
    },
    '--ik-ink': {
      type: 'colour',
      label: 'text colour',
      default: '#3a2417',
    },
    '--ik-roof': {
      type: 'colour',
      label: 'roof colour',
      default: '#b4452f',
    },
    '--ik-roof-dark': {
      type: 'colour',
      label: 'roof title shadow',
      default: '#7e2b1c',
    },
    '--ik-line': {
      type: 'colour',
      label: 'outlines',
      default: '#3a2417',
    },
    '--ik-accent': {
      type: 'colour',
      label: 'current-page highlight and focus',
      default: '#1e6f8c',
    },
    '--ik-room-a': {
      type: 'colour',
      label: 'attic room colour',
      default: '#ffd9c2',
    },
    '--ik-room-b': {
      type: 'colour',
      label: 'porch room colour',
      default: '#d7ecc5',
    },
    '--ik-room-c': {
      type: 'colour',
      label: 'cellar room colour',
      default: '#cfe3f7',
    },
    '--ik-room-d': {
      type: 'colour',
      label: 'closet room colour',
      default: '#f3d9f2',
    },
    '--ik-room-e': {
      type: 'colour',
      label: 'barn room colour',
      default: '#fff0a8',
    },
    '--ik-room-f': {
      type: 'colour',
      label: 'shed room colour',
      default: '#ffd0d8',
    },
    '--ik-font': {
      type: 'font',
      label: 'body font',
      default: '"Trebuchet MS", sans-serif',
    },
    '--ik-head-font': {
      type: 'font',
      label: 'heading font',
      default: '"Comic Sans MS", "Comic Neue", "Chalkboard SE", cursive',
    },
  },
  slots: {
    // Fixed in version 1: the label "Site rooms" and the door's emoji.
    title: {
      kind: 'text',
      label: 'House title',
      min: 1,
      max: 60,
      default: 'Welcome to the Clutter House',
    },
    lede: {
      kind: 'text',
      label: 'Line under the title',
      min: 0,
      max: 120,
      default: 'fourteen doors, six rooms, no wrong turns. mind the cat.',
    },
    rooms: {
      kind: 'list',
      label: 'Rooms',
      min: 1,
      max: 6,
      of: {
        kind: 'group',
        label: 'Room',
        fields: {
          name: {
            kind: 'text',
            label: 'Room name',
            min: 1,
            max: 30,
          },
          icon: {
            kind: 'text',
            label: 'Room emoji',
            min: 0,
            max: 8,
          },
          colour: {
            kind: 'choice',
            label: 'Colour',
            options: [
              {
                name: 'attic',
                label: 'Attic',
              },
              {
                name: 'cellar',
                label: 'Cellar',
              },
              {
                name: 'porch',
                label: 'Porch',
              },
              {
                name: 'closet',
                label: 'Closet',
              },
              {
                name: 'barn',
                label: 'Barn',
              },
              {
                name: 'shed',
                label: 'Shed',
              },
            ],
          },
          links: {
            kind: 'list',
            label: 'Links',
            min: 1,
            max: 6,
            of: {
              kind: 'group',
              label: 'Link',
              fields: {
                icon: {
                  kind: 'text',
                  label: 'Emoji',
                  min: 0,
                  max: 8,
                },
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
          },
        },
      },
      default: [
        {
          name: 'Scribble Attic',
          icon: '🖍️',
          colour: 'attic',
          links: [
            {
              icon: '✏️',
              label: 'Doodles',
              href: '',
            },
            {
              icon: '🧵',
              label: 'Crafts',
              href: '',
            },
            {
              icon: '📖',
              label: 'Tiny comics',
              href: '',
            },
          ],
        },
        {
          name: 'Quiz Cellar',
          icon: '❓',
          colour: 'cellar',
          links: [
            {
              icon: '🧠',
              label: 'Trivia',
              href: '',
            },
            {
              icon: '🔮',
              label: 'Which are you?',
              href: '',
            },
          ],
        },
        {
          name: 'Opinion Porch',
          icon: '☕',
          colour: 'porch',
          links: [
            {
              icon: '🎬',
              label: 'Film notes',
              href: '',
            },
            {
              icon: '🍜',
              label: 'Snack reviews',
              href: '',
            },
            {
              icon: '🎮',
              label: 'Game diary',
              href: '',
            },
          ],
        },
        {
          name: 'Mixtape Closet',
          icon: '🎧',
          colour: 'closet',
          links: [
            {
              icon: '📼',
              label: 'Playlists',
              href: '',
            },
            {
              icon: '🎹',
              label: 'Home recordings',
              href: '',
            },
          ],
        },
        {
          name: 'Button Barn',
          icon: '🔘',
          colour: 'barn',
          links: [
            {
              icon: '🟦',
              label: '88x31s',
              href: '',
            },
            {
              icon: '🤝',
              label: 'Link to me',
              href: '',
            },
          ],
        },
        {
          name: 'Sticker Shed',
          icon: '🏷️',
          colour: 'shed',
          links: [
            {
              icon: '⭐',
              label: 'Stamps',
              href: '',
            },
            {
              icon: '💌',
              label: 'Guestbook',
              href: '',
            },
          ],
        },
      ],
    },
    door_label: {
      kind: 'text',
      label: 'Door text',
      min: 1,
      max: 40,
      default: 'Back to the front door',
    },
    door_href: {
      kind: 'link',
      label: 'Door address',
      default: '',
    },
  },
  words: ['title', 'lede', 'rooms[].name', 'rooms[].links[].label', 'door_label'],
  behaviour: false,
  provenance: 'observed',
  sources: [
    {
      kind: 'source',
      site: 'kopawz.neocities.org',
      url: 'https://kopawz.neocities.org/',
      note: 'A front page offering about fourteen icon-labelled links grouped into playfully named rooms for creative work, trivia, reviews, music, buttons and stamps.',
    },
  ],
  kit: {
    commit: '08e5b103c4274ad6b484fb1ab665cbbca6f38b04',
    path: 'components/navigation/named-rooms-link-hub',
  },
} as const satisfies ElementRecord;
