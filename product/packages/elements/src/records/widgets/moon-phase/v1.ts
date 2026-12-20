import type { ElementRecord } from '../../../contract/types.ts';

export const record = {
  key: 'widgets/moon-phase',
  version: 1,
  name: 'Moon phase',
  summary:
    'An SVG moon whose lit shape is computed locally from the date, with phase name, percent lit, next full and new moon and a date picker.',
  kinds: ['for_visitors', 'for_you'],
  defaultKind: 'for_visitors',
  tokens: {
    '--ik-sky': {
      type: 'colour',
      label: 'panel background',
      default: '#12072e',
    },
    '--ik-border': {
      type: 'colour',
      label: 'panel border and shadow accent',
      default: '#ff5bd6',
    },
    '--ik-lit': {
      type: 'colour',
      label: 'lit moon colour',
      default: '#fff3c9',
    },
    '--ik-lit-crater': {
      type: 'colour',
      label: 'crater colour on the lit side',
      default: '#e0cf98',
    },
    '--ik-dark': {
      type: 'colour',
      label: 'unlit moon colour',
      default: '#2a2152',
    },
    '--ik-text': {
      type: 'colour',
      label: 'text colour',
      default: '#f1e8ff',
    },
    '--ik-accent': {
      type: 'colour',
      label: 'labels and buttons',
      default: '#5ff2ff',
    },
    '--ik-font': {
      type: 'font',
      label: 'font',
      default: '"Trebuchet MS", sans-serif',
    },
    '--ik-size': {
      type: 'length',
      label: 'moon width',
      default: 'min(60vw, 220px)',
      nonNegative: true,
    },
  },
  slots: {
    // Fixed in version 1: the labels "Moon phase" and "Moon", "Loading the sky…", "peek at another night", "tonight".
    title: {
      kind: 'text',
      label: 'Panel title',
      min: 1,
      max: 40,
      default: '☾ tonight’s moon ☾',
    },
    hemisphere: {
      kind: 'choice',
      label: 'Hemisphere',
      options: [
        {
          name: 'north',
          label: 'Northern hemisphere',
        },
        {
          name: 'south',
          label: 'Southern hemisphere',
        },
      ],
      default: 'north',
    },
    jokes: {
      kind: 'group',
      label: 'A line for each phase',
      fields: {
        new_moon: {
          kind: 'text',
          label: 'New moon',
          min: 1,
          max: 80,
        },
        waxing_crescent: {
          kind: 'text',
          label: 'Waxing crescent',
          min: 1,
          max: 80,
        },
        first_quarter: {
          kind: 'text',
          label: 'First quarter',
          min: 1,
          max: 80,
        },
        waxing_gibbous: {
          kind: 'text',
          label: 'Waxing gibbous',
          min: 1,
          max: 80,
        },
        full_moon: {
          kind: 'text',
          label: 'Full moon',
          min: 1,
          max: 80,
        },
        waning_gibbous: {
          kind: 'text',
          label: 'Waning gibbous',
          min: 1,
          max: 80,
        },
        last_quarter: {
          kind: 'text',
          label: 'Last quarter',
          min: 1,
          max: 80,
        },
        waning_crescent: {
          kind: 'text',
          label: 'Waning crescent',
          min: 1,
          max: 80,
        },
      },
      default: {
        new_moon: 'Good night for hiding.',
        waxing_crescent: 'A fingernail of light.',
        first_quarter: 'Half a moon, all the vibes.',
        waxing_gibbous: 'Getting plump.',
        full_moon: 'Howl-ready.',
        waning_gibbous: 'Past its prime, still shiny.',
        last_quarter: 'Half a moon again.',
        waning_crescent: 'Last sliver. Sleep in.',
      },
    },
  },
  words: ['title'],
  behaviour: {
    config: ['jokes'],
  },
  provenance: 'common-pattern',
  sources: [
    {
      kind: 'seen_on',
      site: 'nenrikido.neocities.org',
      url: 'https://nenrikido.neocities.org/',
      note: 'Lunar section: the moon today.',
    },
    {
      kind: 'seen_on',
      site: 'wygolvillage.neocities.org',
      url: 'https://wygolvillage.neocities.org/',
      note: 'Moon Module widget.',
    },
  ],
  kit: {
    commit: '08e5b103c4274ad6b484fb1ab665cbbca6f38b04',
    path: 'components/widgets/moon-phase',
  },
} as const satisfies ElementRecord;
