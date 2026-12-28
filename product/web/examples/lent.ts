import type { FileFacts } from '@hrizzup/page';

/** Where the examples' own files are answered from once more (`app/files/example`). */
const AT = '/files/example/';

/** The name a build gives a file, with its mark in it: `ink-frog.1cplzr7zeiijv.webp`. */
const nameOf = (url: string): string => url.slice(url.lastIndexOf('/') + 1);

/**
 * A file of an example, as an element gets it. An element runs sealed, and its seal lets it read people's files under `/files/` and
 * nothing else of ours. So what an example gives to an element is served there, under an id of its own.
 */
export const lent = (file: FileFacts): FileFacts => ({
  ...file,
  id: `${file.id.slice(0, -1)}e`,
  url: AT + nameOf(file.url),
  ...(file.sizes ? { sizes: file.sizes.map(([wide, url]) => [wide, AT + nameOf(url)]) } : {}),
});

const KINDS: Readonly<Record<string, readonly [folder: string, type: string]>> = {
  avif: ['pictures', 'image/avif'],
  webp: ['pictures', 'image/webp'],
  mp3: ['sounds', 'audio/mpeg'],
};

/** Where in this folder the file with such an address lies; `null` when no example has it. */
export function lentFile(
  name: string,
  files: readonly FileFacts[],
): { path: string; type: string } | null {
  const has = files.some(({ url, sizes = [] }) =>
    [url, ...sizes.map(([, at]) => at)].some((at) => nameOf(at) === name),
  );
  const [first = '', ending = ''] = [name.split('.')[0], name.split('.').at(-1)];
  const kind = KINDS[ending];
  return has && kind ? { path: `${kind[0]}/${first}.${ending}`, type: kind[1] } : null;
}
