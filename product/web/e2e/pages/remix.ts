import type { Page } from '../pages.ts';

/**
 * What a page can be made to look like, in the sandbox: titles in every way, grounds, typefaces. It never exists on production.
 * Imports only the `Page` type from `../pages.ts`, never a value, as every file here.
 */
export const remixPages: readonly Page[] = [
  {
    route: '/sandbox/remix',
    name: 'sandbox-remix',
    path: '/sandbox/remix',
    budget: 'standard',
    absentOn: ['production'],
  },
];
