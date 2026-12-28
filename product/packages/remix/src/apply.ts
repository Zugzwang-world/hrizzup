import { apply } from '@hrizzup/page';
import type { Op, Page } from './page.ts';

export { isObject as isPlainObject, valueAt as at } from '@hrizzup/page';

/** The page with these steps done. Whatever is gone by then is left out quietly. */
export const applied = (page: Page, ops: readonly Op[]): Page => apply(page, ops).page;
