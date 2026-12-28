import { fileOf } from '@hrizzup/shelf/files';
import { currentEnvironment, siteOrigin } from '@/lib/env.ts';
import { StorageUnavailable } from '@/lib/social/media/storage.ts';
import { inFolder, type Objects, objects } from './objects.ts';
import { type Asked, type EmbedFile, sealed, typeOf } from './sealed.ts';
import { noFile } from './send-file.ts';

/**
 * An element's files, at `/embed/<site>/<element>/<version>/<path>` (docs/design/embed.md). The merged records say which files there
 * are and which bytes each has; the bytes come from storage by their hash. So what is served is always exactly what was reviewed. A
 * version never changes: browsers keep its files for a year.
 */

/** Which file an address means (`['small', 'eleven-left', '1', 'pic', 'wall.webp']`), exactly as the records have it. Never a guess. */
export async function embedFile(at: readonly string[]): Promise<EmbedFile | null> {
  const [site, element, version = '', ...rest] = at;
  if (!/^[1-9]\d{0,5}$/.test(version)) return null;
  const [key, path] = [`${site}/${element}`, rest.join('/')];
  const type = typeOf(path);
  const line = type && (await fileOf(`${key}@${version}`, path));
  if (!line) return null;
  return { key, version: Number(version), path, type, bytes: line[1], sha256: line[2] };
}

type Env = Readonly<Record<string, string | undefined>>;

/**
 * The origin an element's policy names: the one it was asked from, if that is one of ours, otherwise the site's own. (A list of all our
 * addresses would show the inner ones to everybody.)
 */
export function originFor(host: string | null, env: Env = process.env): string {
  const site = siteOrigin(env);
  if (host === null || host === new URL(site).host) return site;
  if (host === env.VERCEL_URL || host === env.VERCEL_BRANCH_URL) return `https://${host}`;
  const isHere = currentEnvironment(env) === 'development';
  return isHere && /^(?:localhost|127\.0\.0\.1)(?::\d{1,5})?$/.test(host) ? `http://${host}` : site;
}

/** The one answer for a file of an element: for the address itself and for the photographer. */
export async function embedAnswer(
  file: EmbedFile | null,
  asked: Asked,
  from: Objects | null = objects(),
): Promise<Response> {
  if (!file) return noFile();
  try {
    return await sealed(
      file,
      asked,
      async (range) =>
        (await fromPacker(file, range)) ?? (await from?.open(shelfKey(file.sha256), range)) ?? null,
    );
  } catch (error) {
    if (error instanceof StorageUnavailable) return noFile(503);
    throw error;
  }
}

export const shelfKey = (sha256: string): string => `shelf/${sha256}`;

/** In development `EMBED_DIR` may name the folder the library's packer wrote, so its files needn't pass the gate to be seen. */
async function fromPacker({ key, version, path }: EmbedFile, range: string | null) {
  const folder = process.env.EMBED_DIR;
  if (!folder || currentEnvironment() !== 'development') return null;
  return inFolder(folder, () => 'application/octet-stream').open(
    `${key}/${version}/${path}`,
    range,
  );
}
