import type { MediaRead } from '@/lib/social/media/piece.ts';
import { noFile, SEALED, sendFile } from './send-file.ts';

/**
 * The seal round an element (docs/design/embed.md, rules 5 and 6): which files it may have, and what its page may do. Nothing here
 * knows where the bytes lie, so the hostile element of the tests gets exactly the answers a real one gets.
 */

/** By the ending, from this table alone. Another ending is no file. */
const TYPES: Readonly<Record<string, string>> = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  mjs: 'text/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
  json: 'application/json; charset=utf-8',
  // the licences that lie beside typefaces and shared code
  txt: 'text/plain; charset=utf-8',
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

/** `origin` as `originFor` says it. */
export type Asked = { origin: string; range?: string | null; withBody?: boolean };

/** `open` reads the bytes, or the piece of them that is asked for. */
export async function sealed(
  file: EmbedFile,
  { origin, range = null, withBody = true }: Asked,
  open: (range: string | null) => Promise<Omit<MediaRead, 'type'> | null>,
): Promise<Response> {
  const how = {
    type: file.type,
    tag: `embed:${file.key}/${file.version}`,
    policy: file.type.startsWith('text/html') ? policyFor(file, origin) : SEALED,
  };
  // The record alone knows all of it.
  if (!withBody) return sendFile({ status: 200, length: file.bytes, body: null }, how);
  const read = await open(range);
  return read ? sendFile(read, how) : noFile();
}
