import { filesOf, type Json, type Page } from '@hrizzup/page';

/**
 * The same page with other files in it. A file that has no other goes, and with it an entry that was about nothing else: a photo with
 * its line, never something with a name of its own.
 */
export function withFiles(page: Page, other: (file: string) => string | undefined): Page {
  const files = new Set(filesOf(page));
  const isFile = (value: Json | undefined): value is string =>
    typeof value === 'string' && files.has(value);
  const walk = (value: Json): Json | undefined => {
    if (isFile(value)) return other(value);
    if (Array.isArray(value)) return value.map(walk).filter((one) => one !== undefined);
    if (value === null || typeof value !== 'object') return value;
    const held = Object.entries(value).filter(([, one]) => one !== undefined) as [string, Json][];
    const kept = held.flatMap(([key, one]) => {
      const now = walk(one);
      return now === undefined ? [] : [[key, now] as const];
    });
    const isEntry = 'id' in value && !('fill' in value) && !('name' in value);
    if (isEntry && held.some(([, one]) => isFile(one) && other(one) === undefined))
      return undefined;
    return Object.fromEntries(kept);
  };
  return walk(page as unknown as Json) as unknown as Page;
}
