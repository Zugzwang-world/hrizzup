import { fit as check } from '@hrizzup/page';
import { expect, it } from 'vitest';
import { FILES, START } from './bench-page.ts';

it('the page to try things on is one that could be published', () => {
  const stops = check(START, { get: () => undefined }, { files: new Set(Object.keys(FILES)) });
  expect(stops.filter((one) => one.stop)).toEqual([]);
});
