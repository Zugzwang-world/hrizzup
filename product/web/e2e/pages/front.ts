import type { Page } from '../pages.ts';

/**
 * Hrizzup's own screens for the checks: the front, coming in, the marketplace, what is printed, and the bench that shows every part
 * they are built from. None exists on production until launch. Imports only the `Page` type from `../pages.ts`, never a value, as
 * every file here.
 */
export const frontPages: readonly Page[] = [
  // The front by its own address. At `/` it stands in the holding page's place everywhere but on production (next.config.ts).
  { route: '/home', name: 'front', path: '/home', budget: 'standard', absentOn: ['production'] },
  {
    route: '/home/[page]',
    name: 'front-example',
    path: '/home/ines',
    budget: 'standard',
    absentOn: ['production'],
  },
  // One page through one of its links.
  {
    route: '/home/[page]/[link]',
    name: 'front-example-link',
    path: '/home/mika/band',
    budget: 'standard',
    absentOn: ['production'],
  },
  { route: '/start', name: 'start', path: '/start', budget: 'standard', absentOn: ['production'] },
  {
    route: '/start/[way]',
    name: 'start-gift',
    path: '/start/gift',
    budget: 'standard',
    absentOn: ['production'],
  },
  {
    route: '/market',
    name: 'market',
    path: '/market',
    budget: 'standard',
    absentOn: ['production'],
  },
  {
    route: '/market/[kind]/[slug]',
    name: 'market-page',
    path: '/market/page/mika',
    budget: 'standard',
    absentOn: ['production'],
  },
  // One thing in its tall shape, which runs once somebody is there; and one that is longer than any window.
  {
    route: '/market/[kind]/[slug]',
    name: 'market-thing',
    path: '/market/element/take-one',
    budget: 'standard',
    absentOn: ['production'],
  },
  {
    route: '/market/[kind]/[slug]',
    name: 'market-long-thing',
    path: '/market/element/still-there',
    budget: 'standard',
    absentOn: ['production'],
  },
  {
    route: '/market/give',
    name: 'market-give',
    path: '/market/give',
    budget: 'standard',
    absentOn: ['production'],
  },
  {
    route: '/print',
    name: 'print',
    path: '/print?of=mika',
    budget: 'standard',
    absentOn: ['production'],
  },
  {
    route: '/print/[what]',
    name: 'print-flyer',
    path: '/print/flyer?of=mika',
    budget: 'standard',
    absentOn: ['production'],
  },
  {
    route: '/sandbox/ui',
    name: 'sandbox-ui',
    path: '/sandbox/ui',
    budget: 'standard',
    absentOn: ['production'],
  },
];
