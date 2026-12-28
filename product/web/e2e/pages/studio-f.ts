import type { Page } from '../pages.ts';

/**
 * The pages of part F (the brain), joined in `pages.ts`: one, on the console. Admins only, so it answers 404 to everyone else, like
 * every console page; the screen check also opens it as the console's admin test account (`brainAdminChecks`, joined in
 * `screens.spec.ts`). Its pictures show no person: the page counts in fives and leaves out whatever rests on fewer than five.
 */
export const studioFPages: readonly (Page & { status: 404 })[] = [
  {
    route: '/console/brain',
    name: 'console-brain',
    path: '/console/brain',
    status: 404,
    budget: 'standard',
  },
];

/** The same page as an admin sees it, with the heading it must show. */
export const brainAdminChecks: readonly { name: string; path: string; admin: string }[] = [
  { name: 'console-brain-admin', path: '/console/brain', admin: 'The brain' },
];
