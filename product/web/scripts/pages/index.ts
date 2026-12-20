import { elements250 } from './elements-250.ts';
import { pim } from './pim.ts';
import { roundaboutRadio } from './roundabout-radio.ts';
import type { PageFile } from './types.ts';

/**
 * Every sample page, in the order the seed builds them (docs/design/pages.md, section 5.4). The seed's sign-in may make three
 * accounts a day, and these are three: the first run uses them all.
 */
export const pageFiles: readonly PageFile[] = [pim, roundaboutRadio, elements250];
