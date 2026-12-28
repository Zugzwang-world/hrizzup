import type { Answers, Files, Page } from '@hrizzup/page';
import { load, loadCards } from '@hrizzup/shelf/load';
import { type Made, pagesFor } from './make.ts';

export type { Answers, Facets } from '@hrizzup/page';
export type { Made } from './make.ts';
export type { Shape } from './shapes.ts';
export type { Ask, Result, Way } from './way.ts';
export { type Given, runWay, type Told, ways } from './ways.ts';

const whys = new WeakMap<Page, string>();
/** One line on why a first page is as it is, in what the person said and showed. */
export const whyOf = (page: Page): string | undefined => whys.get(page);

/** First pages one after another, each as soon as it is there. */
export async function* makeFirst(
  answers: Answers,
  files: Files,
  round = 0,
): AsyncGenerator<Made, void> {
  for await (const one of pagesFor(answers, files, round, { cards: await loadCards(), load })) {
    whys.set(one.page, one.why);
    yield one;
  }
}

/**
 * Three first pages from what somebody told us, by plain code. The same answers and round give the same three; "Three others" asks for
 * the next round.
 */
export async function firstPages(
  answers: Answers,
  files: Files,
  round = 0,
): Promise<[Page, Page, Page]> {
  const pages: Page[] = [];
  for await (const { page } of makeFirst(answers, files, round)) pages.push(page);
  return pages as [Page, Page, Page];
}
