import type { Page } from '../pages.ts';

/**
 * Hrizzup's own screens for the checks: the front, coming in, the marketplace, what is printed, and the bench that shows every part
 * they are built from. None exists on production until launch. Imports only the `Page` type from `../pages.ts`, never a value, as
 * every file here.
 */
export const frontPages: readonly Page[] = [
  {
    route: '/sandbox/ui',
    name: 'sandbox-ui',
    path: '/sandbox/ui',
    budget: 'standard',
    absentOn: ['production'],
  },
];
