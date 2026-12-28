import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Sends the elements' files through the hash gate (docs/design/embed.md): asks the site what it lacks, packs what this folder has of
 * it, and goes on until nothing is left. Needs no key.
 *
 *     node scripts/shelf-send.ts <the packer's folder> https://staging.hrizzup.com
 *
 * On a preview, `VERCEL_AUTOMATION_BYPASS_SECRET` lets it past Vercel's login.
 */

const PACK_BYTES = 4 * 1024 * 1024;
/** Room for the header: 200 lines of 90 bytes. */
const HEADER_BYTES = 20 * 1024;
const PACK_FILES = 200;
const TRIES = 5;

/** The files as one pack, as the gate reads it. */
export function packOf(files: readonly (readonly [sha256: string, bytes: Uint8Array])[]): Buffer {
  const list = files.map(([sha256, bytes]) => [sha256, bytes.byteLength]);
  const header = Buffer.from(JSON.stringify({ hz: 1, files: list }));
  const long = Buffer.alloc(4);
  long.writeUInt32BE(header.byteLength);
  return Buffer.concat([long, header, ...files.map(([, bytes]) => bytes)]);
}

/** Every file below a folder, by its hash. */
function filesBelow(folder: string): Map<string, string> {
  const found = new Map<string, string>();
  for (const name of readdirSync(folder, { recursive: true, encoding: 'utf8' })) {
    const path = join(folder, name);
    if (!statSync(path).isFile()) continue;
    found.set(createHash('sha256').update(readFileSync(path)).digest('hex'), path);
  }
  return found;
}

const wait = (seconds: number) => new Promise((resolve) => setTimeout(resolve, seconds * 1000));

/** One request, tried again when the gate says it is too much at once or storage is away. */
async function ask(url: string, init: RequestInit = {}): Promise<Record<string, unknown>> {
  const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
  const headers = {
    ...init.headers,
    ...(bypass ? { 'x-vercel-protection-bypass': bypass } : {}),
  };
  for (let tries = 1; ; tries++) {
    const response = await fetch(url, { ...init, headers });
    const text = await response.text();
    if (response.ok) return JSON.parse(text);
    if (tries === TRIES || ![429, 502, 503, 504].includes(response.status)) {
      throw new Error(`${response.status} ${text.slice(0, 300)}`);
    }
    await wait(Number(response.headers.get('retry-after')) || 5 * tries);
  }
}

/** The site is several running functions, and each remembers for a few seconds what storage held. */
const REMEMBERS = 6;

/** Sends what is wanted and lies here; true when the site then lacks nothing. */
export async function sendAll(
  folder: string,
  origin: string,
  { say = console.log, pause = wait } = {},
): Promise<boolean> {
  const url = `${origin}/api/v1/shelf`;
  const here = filesBelow(folder);
  for (let round = 1; ; round++) {
    const { wants } = (await ask(url)) as { wants: [string, number][] };
    const next = wants.filter(([sha256]) => here.has(sha256));
    if (wants.length === 0) say('Everything is there.');
    else if (next.length === 0) say(`Still wanted, and not in this folder: ${wants.length} files.`);
    if (next.length === 0) return wants.length === 0;
    if (round > TRIES) throw new Error(`${next.length} files don't stay there.`);
    while (next.length > 0) {
      const pack: [string, Uint8Array][] = [];
      let room = PACK_BYTES - HEADER_BYTES;
      for (let one = next[0]; one && one[1] <= room && pack.length < PACK_FILES; one = next[0]) {
        next.shift();
        room -= one[1];
        pack.push([one[0], readFileSync(here.get(one[0]) as string)]);
      }
      if (pack.length === 0)
        throw new Error(`Over 4 MB, so it can't pass: ${here.get(next[0]?.[0] ?? '')}`);
      const { kept, had } = await ask(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/octet-stream' },
        body: new Uint8Array(packOf(pack)),
      });
      say(`${pack.length} files: ${kept} new, ${had} there already.`);
    }
    await pause(REMEMBERS);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [folder, origin] = process.argv.slice(2);
  if (!folder || !origin) throw new Error('shelf-send.ts <folder> <origin>');
  if (!(await sendAll(folder, origin.replace(/\/$/, '')))) process.exitCode = 1;
}
