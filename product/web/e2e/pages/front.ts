import type { Page } from '../pages.ts';

/**
 * Hrizzup's own screens for the checks: the front, coming in, and the bench that shows every part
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
  { route: '/start', name: 'start', path: '/start', budget: 'standard', absentOn: ['production'] },
  {
    route: '/start/[way]',
    name: 'start-gift',
    path: '/start/gift',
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
