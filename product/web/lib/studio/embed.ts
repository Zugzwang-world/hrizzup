import { fileOf } from '@hrizzup/shelf/files';
import { currentEnvironment, siteOrigin } from '@/lib/env.ts';
import { StorageUnavailable } from '@/lib/social/media/storage.ts';
import { inFolder, type Objects, objects } from './objects.ts';
import { noFile, SEALED, sendFile } from './send-file.ts';

/**
 * An element's files, at `/embed/<site>/<element>/<version>/<path>` (docs/design/embed.md). The merged records say which files there
 * are and which bytes each has; the bytes come from storage by their hash. So what is served is always exactly what was reviewed. A
 * version never changes: browsers keep its files for a year.
 */

/** By the ending, from this table alone. Another ending is no file. */
const TYPES: Readonly<Record<string, string>> = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  mjs: 'text/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
  json: 'application/json; charset=utf-8',
  svg: 'image/svg+xml',
  webp: 'image/webp',
  jpg: 'image/jpeg',
  png: 'image/png',
  avif: 'image/avif',
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  ogg: 'audio/ogg',
  wav: 'audio/wav',
  webm: 'video/webm',
  mp4: 'video/mp4',
  woff2: 'font/woff2',
  glb: 'model/gltf-binary',
  wasm: 'application/wasm',
};
export const typeOf = (path: string): string | undefined => {
  const ending = path.slice(path.lastIndexOf('.') + 1);
  return Object.hasOwn(TYPES, ending) ? TYPES[ending] : undefined;
};

/** The address without the file: `small/eleven-left`, 1. */
export type EmbedFile = {
  key: string;
  version: number;
  path: string;
  type: string;
  bytes: number;
  sha256: string;
};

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

/**
 * What an element's page may do. Its addresses are written out: `'self'` means nothing in a sealed frame in Safari's engine, and in
 * Chromium it would open our own calls to it. Scripts also come from the shared kit, which lies beside the elements. Everything else on
 * the shelf gets `SEALED`.
 */
export function policyFor({ key, version }: Pick<EmbedFile, 'key' | 'version'>, origin: string) {
  const own = `${origin}/embed/${key}/${version}/`;
  const theirs = `${origin}/files/`;
  return [
    'sandbox allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms',
    "default-src 'none'",
    `script-src ${own} ${origin}/embed/kit/ 'unsafe-inline' 'unsafe-eval' blob: data:`,
    `style-src ${own} 'unsafe-inline'`,
    `img-src ${own} ${theirs} data: blob:`,
    `media-src ${own} ${theirs} data: blob:`,
    `connect-src ${own} ${theirs} data: blob:`,
    `font-src ${own} data:`,
    'worker-src blob: data:',
    `frame-ancestors ${origin}`,
    "form-action 'none'",
    "base-uri 'none'",
  ].join('; ');
}

export type Asked = { origin: string; range?: string | null; withBody?: boolean };

/** The one answer for a file of an element: for the address itself, the photographer and the tests. */
export async function embedAnswer(
  file: EmbedFile | null,
  { origin, range = null, withBody = true }: Asked,
  from: Objects | null = objects(),
): Promise<Response> {
  if (!file) return noFile();
  const how = {
    type: file.type,
    tag: `embed:${file.key}/${file.version}`,
    policy: file.type.startsWith('text/html') ? policyFor(file, origin) : SEALED,
  };
  // The record alone knows all of it.
  if (!withBody) return sendFile({ status: 200, length: file.bytes, body: null }, how);
  try {
    const read =
      (await fromPacker(file, range)) ?? (await from?.open(shelfKey(file.sha256), range));
    return read ? sendFile(read, how) : noFile();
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
