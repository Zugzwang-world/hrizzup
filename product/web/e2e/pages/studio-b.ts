import type { Page } from '../pages.ts';

/** The builder's pages of part B (the builder and every screen round it), joined in `pages.ts`. Each says `absentOn: ['production']`. */
export const studioBPages: readonly Page[] = [
  {
    route: '/studio/try/sheet',
    name: 'studio-try-sheet',
    path: '/studio/try/sheet',
    budget: 'standard',
    absentOn: ['production'],
  },
];
