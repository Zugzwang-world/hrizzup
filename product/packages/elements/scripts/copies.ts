import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Where the kit's copies live in this package, and how to read one (design, sections 4 and 5). A copy is a
 * folder `kit/<category>/<slug>/v<N>/` holding the kit's `index.html`, `style.css`, `README.md`, `meta.json` and,
 * when the element has one, `script.js`, byte for byte, and a `kit.json` beside them naming the kit's commit,
 * the element's path there and each file's SHA-256.
 */

export const PACKAGE_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const KIT_ROOT = join(PACKAGE_ROOT, 'kit');
export const GENERATED_ROOT = join(PACKAGE_ROOT, 'src', 'generated');
export const RECORDS_ROOT = join(PACKAGE_ROOT, 'src', 'records');

/** The kit's files an element is taken with, in the order they are listed. `preview.jpg` is never copied. */
export const COPIED_FILES = [
  'index.html',
  'style.css',
  'README.md',
  'meta.json',
  'script.js',
] as const;

export type KitJson = {
  readonly commit: string;
  readonly files: { readonly [name: string]: string };
  readonly path: string;
};

export type Copy = {
  /** `category/slug`. */
  readonly key: string;
  readonly version: number;
  /** The folder, absolute. */
  readonly directory: string;
  /** Each file's text, by name (`kit.json` aside). */
  readonly files: { readonly [name: string]: string };
  readonly kitJson: KitJson;
};

export const sha256 = (bytes: Uint8Array | string): string =>
  createHash('sha256').update(bytes).digest('hex');

/** Plain code-unit order, the same on every machine (never a locale's). */
export const compareText = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/** `kit.json` as it is written: keys sorted, two-space indent, a final new line. */
export function kitJsonText(kitJson: KitJson): string {
  const files = Object.fromEntries(
    Object.entries(kitJson.files).sort(([a], [b]) => compareText(a, b)),
  );
  return `${JSON.stringify({ commit: kitJson.commit, files, path: kitJson.path }, null, 2)}\n`;
}

const folders = (directory: string): string[] =>
  existsSync(directory)
    ? readdirSync(directory)
        .filter((name) => statSync(join(directory, name)).isDirectory())
        .sort()
    : [];

/** Every copy under `kit/`, in key then version order. */
export function listCopies(root: string = KIT_ROOT): Copy[] {
  const copies: Copy[] = [];
  for (const category of folders(root)) {
    for (const slug of folders(join(root, category))) {
      for (const folder of folders(join(root, category, slug))) {
        const match = /^v([1-9][0-9]{0,3})$/.exec(folder);
        if (!match)
          throw new Error(`kit/${category}/${slug}/${folder} isn't a version folder (v1 to v9999)`);
        const directory = join(root, category, slug, folder);
        const files: { [name: string]: string } = {};
        for (const name of readdirSync(directory).sort()) {
          if (name !== 'kit.json') files[name] = readFileSync(join(directory, name), 'utf8');
        }
        copies.push({
          key: `${category}/${slug}`,
          version: Number(match[1]),
          directory,
          files,
          kitJson: JSON.parse(readFileSync(join(directory, 'kit.json'), 'utf8')) as KitJson,
        });
      }
    }
  }
  return copies;
}
