import type { Page } from '../pages.ts';

/** A code of the right shape that nobody ever had. */
const NOBODYS = 'aaaaaaaaaaaaaaaaaaaaaa';

/**
 * The builder's pages of part A (the ground: links, files and what elements need), joined in `pages.ts`. Each says
 * `absentOn: ['production']`. What stands behind an open link is a person's page, which the studio's own examples check.
 */
export const studioAPages: readonly Page[] = [
  {
    route: '/link/[code]',
    name: 'link-not-open',
    path: `/link/${NOBODYS}`,
    budget: 'standard',
    absentOn: ['production'],
  },
  {
    route: '/link/[code]/[word]',
    name: 'link-room-not-open',
    path: `/link/${NOBODYS}/story`,
    budget: 'standard',
    absentOn: ['production'],
  },
];
