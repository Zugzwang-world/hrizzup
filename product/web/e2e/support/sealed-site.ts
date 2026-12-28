import { readFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import { framesFrom } from '../../lib/players.ts';
import { pieceFrom } from '../../lib/social/media/piece.ts';
import { embedAnswer, shelfKey, typeOf } from '../../lib/studio/embed.ts';
import type { Objects } from '../../lib/studio/objects.ts';
import { noFile, sendFile } from '../../lib/studio/send-file.ts';

/**
 * Two small sites on this machine, for proving the seal round an element (docs/design/embed.md, section 4): ours, which serves the test's
 * elements through the very code that serves the real ones, on a page with the headers our pages have; and one far away, which writes
 * down everything that reaches it. Nothing here is on the shelf, and no staging is asked.
 */
export type SealedSites = {
  /** Our page with one element in a frame, sealed as `<Frame>` seals it. `open`: the same element with no seal at all, to see that what it tries would work. */
  page(element: 'needs' | 'ways-out', seal?: 'sealed' | 'open'): string;
  /** The addresses that were asked for far away. */
  arrived: string[];
  /** Our own calls and pages that were asked for from inside. */
  asked: string[];
  close(): Promise<void>;
};

export const SEAL = 'allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms';

const file = (name: string) =>
  readFileSync(fileURLToPath(new URL(`../sealed/${name}`, import.meta.url)));
const text = (words: string) => new TextEncoder().encode(words);

/** Half a second of a plain tone. */
function song(): Uint8Array {
  const [rate, samples] = [8000, 4000];
  const wav = Buffer.alloc(44 + samples * 2);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(36 + samples * 2, 4);
  wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16);
  for (const [at, value] of [
    [20, 1],
    [22, 1],
    [32, 2],
    [34, 16],
  ] as const) {
    wav.writeUInt16LE(value, at);
  }
  wav.writeUInt32LE(rate, 24);
  wav.writeUInt32LE(rate * 2, 28);
  wav.write('data', 36);
  wav.writeUInt32LE(samples * 2, 40);
  for (let at = 0; at < samples; at++) {
    wav.writeInt16LE(Math.round(8000 * Math.sin((at * 2 * Math.PI * 440) / rate)), 44 + at * 2);
  }
  return wav;
}
const PIXEL = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
);
const WORKLET =
  "registerProcessor('two', class extends AudioWorkletProcessor { process() { return true; } });";

/** Two elements of our own: the one under test, and a neighbour it must not reach. */
const files = (): Readonly<Record<string, Uint8Array>> => ({
  'one/needs.html': file('needs.html'),
  'one/needs.js': file('needs.js'),
  'one/ways-out.html': file('ways-out.html'),
  'one/ways-out.js': file('ways-out.js'),
  'one/look.css': text('body { --ours: 1 }'),
  'one/data.json': text('{"here":1}'),
  'one/module.js': text('export default 1;'),
  'one/worklet.js': text(WORKLET),
  'one/pic.png': PIXEL,
  'one/song.wav': song(),
  'other/data.json': text('{"here":2}'),
  'other/x.js': text('window.other = 1;'),
});

const listening = (server: Server): Promise<number> =>
  new Promise((done) => {
    server.listen(0, '127.0.0.1', () => done((server.address() as AddressInfo).port));
  });
const closed = (server: Server) =>
  new Promise<void>((done) => {
    server.closeAllConnections();
    server.close(() => done());
  });

export async function sealedSites(): Promise<SealedSites> {
  const [arrived, asked]: [string[], string[]] = [[], []];
  const far = createServer((request, response) => {
    arrived.push(request.url?.split('?')[0] ?? '');
    response.setHeader('Access-Control-Allow-Origin', '*');
    response.end('far away');
  });
  far.on('upgrade', (request, socket) => {
    arrived.push(`${request.url?.split('?')[0]} (socket)`);
    socket.destroy();
  });
  const farPort = await listening(far);

  const bytes = files();
  const open = async (name: string, type: string, range: string | null) => {
    const found = bytes[name];
    return found
      ? pieceFrom(found.byteLength, type, range, (from, to) =>
          new Blob([Uint8Array.from(found.subarray(from, to + 1))]).stream(),
        )
      : null;
  };
  const store = {
    open: (key: string, range: string | null = null) => {
      return open(key.slice(shelfKey('').length), 'application/octet-stream', range);
    },
  } as Objects;

  async function answer(path: string, origin: string, range: string | null): Promise<Response> {
    const [, area, ...at] = path.split('/');
    if (area === 'embed') {
      const [site, element, version, ...rest] = at;
      const name = `${element}/${rest.join('/')}`;
      const type = typeOf(name);
      const size = bytes[name]?.byteLength;
      if (site !== 'test' || version !== '1' || !type || !size) return noFile();
      const key = `test/${element}`;
      const one = { key, version: 1, path: rest.join('/'), type, bytes: size, sha256: name };
      return embedAnswer(one, { origin, range }, store);
    }
    if (area === 'files') {
      const [name, type] =
        at[0] === 'f_sound' ? ['one/song.wav', 'audio/wav'] : ['one/pic.png', 'image/png'];
      const read = await open(name, type, range);
      return read ? sendFile(read, { type, tag: 'studio:file:test' }) : noFile();
    }
    if (area === 'open') {
      const name = at.join('/');
      const read = await open(name, typeOf(name) ?? '', null);
      return read ? new Response(read.body, { headers: { 'Content-Type': read.type } }) : noFile();
    }
    if (area === 'page') {
      const page = (frame: string) =>
        `<!doctype html><title>Our page</title><script>addEventListener('message', ({ data }) => { window.report = data.report; });</script>
<iframe ${frame}.html?away=${farPort}" style="width: 390px; height: 400px"></iframe>`;
      if (at[0] === 'open') {
        return new Response(page(`src="/open/one/${at[1]}`), {
          headers: { 'Content-Type': 'text/html' },
        });
      }
      const html = page(
        `sandbox="${SEAL}" referrerpolicy="no-referrer" src="/embed/test/one/1/${at[1]}`,
      );
      const headers = {
        'Content-Type': 'text/html',
        'Content-Security-Policy': framesFrom,
        'X-Frame-Options': 'DENY',
        'Set-Cookie': 'hz_draft=secret; HttpOnly; SameSite=Lax',
      };
      return new Response(html, { headers });
    }
    asked.push(path);
    return Response.json({ ok: true, secret: 'secret' });
  }

  const ours = createServer(async (request, response) => {
    const origin = `http://${request.headers.host}`;
    const path = new URL(request.url ?? '/', origin).pathname;
    if (path === '/favicon.ico') return response.end();
    const found = await answer(path, origin, request.headers.range ?? null);
    response.writeHead(found.status, Object.fromEntries(found.headers));
    if (found.body) Readable.fromWeb(found.body as never).pipe(response);
    else response.end();
  });
  const port = await listening(ours);

  return {
    page: (element, seal = 'sealed') => `http://127.0.0.1:${port}/page/${seal}/${element}`,
    arrived,
    asked,
    close: async () => {
      await Promise.all([closed(ours), closed(far)]);
    },
  };
}
