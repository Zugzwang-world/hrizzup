import type { Page } from '../../pages.ts';
import { agentsPages } from './agents.ts';

/**
 * The social sandbox's pages for the checks (docs/social/build.md, sections 8.2 and 8.3), joined from
 * each area's own file. `e2e/pages.ts` takes the list once. An area's file imports only the `Page` type from
 * `../../pages.ts`, never a value, so the two never load each other.
 */
export const socialPages: readonly Page[] = [...agentsPages];
