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
  // The studio itself and its screens, each on an example page that stays in the browser. The studio's own page is empty, since the
  // page under it is checked by `/studio/try/sheet`.
  {
    route: '/studio/try',
    name: 'studio-try',
    path: '/studio/try',
    budget: 'standard',
    absentOn: ['production'],
  },
  {
    route: '/studio/try/[which]',
    name: 'studio-try-empty',
    path: '/studio/try/empty',
    budget: 'standard',
    absentOn: ['production'],
  },
  {
    route: '/studio',
    name: 'studio',
    path: '/studio?page=p_trialempty00',
    budget: 'standard',
    absentOn: ['production'],
  },
  {
    route: '/studio/ai',
    name: 'studio-ai',
    // With a page it is the studio with a drawer over it, which the check would take for an overlap: without one, a page begins here.
    path: '/studio/ai',
    budget: 'standard',
    absentOn: ['production'],
  },
  {
    route: '/studio/publish',
    name: 'studio-publish',
    path: '/studio/publish?page=p_trialradio00',
    budget: 'standard',
    absentOn: ['production'],
  },
  {
    route: '/studio/links',
    name: 'studio-links',
    path: '/studio/links?page=p_trialradio00',
    budget: 'standard',
    absentOn: ['production'],
  },
  {
    route: '/studio/print',
    name: 'studio-print',
    path: '/studio/print?page=p_trialradio00',
    budget: 'standard',
    absentOn: ['production'],
  },
  {
    route: '/studio/messages',
    name: 'studio-messages',
    path: '/studio/messages?page=p_trialradio00',
    budget: 'standard',
    absentOn: ['production'],
  },
  {
    route: '/studio/give',
    name: 'studio-give',
    path: '/studio/give?page=p_trialradio00',
    budget: 'standard',
    absentOn: ['production'],
  },
  {
    route: '/studio/code',
    name: 'studio-code',
    path: '/studio/code?page=p_trialradio00',
    budget: 'standard',
    absentOn: ['production'],
  },
  {
    route: '/studio/pages',
    name: 'studio-pages',
    path: '/studio/pages',
    budget: 'standard',
    absentOn: ['production'],
  },
  {
    route: '/connect',
    name: 'connect',
    path: '/connect',
    budget: 'standard',
    absentOn: ['production'],
  },
];
