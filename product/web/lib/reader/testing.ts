import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { createServer } from 'node:https';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Ways } from './open.ts';

/** The whole web on this machine, for a test: every name leads to one small server with a certificate made for just now. */
export type Web = {
  ways: Ways;
  /** What was asked for, host and path. */
  asked: string[];
  put(address: string, answer: Answer): void;
  away(): void;
};
export type Answer = (request: IncomingMessage, response: ServerResponse) => void;
export const says =
  (body: string | Buffer, headers: Record<string, string> = {}, status = 200): Answer =>
  (_, response) => {
    response.writeHead(status, { 'content-type': 'text/html; charset=utf-8', ...headers });
    response.end(body);
  };
export const leadsTo = (location: string) => says('', { location }, 302);

export async function webHere(hosts: readonly string[]): Promise<Web> {
  const folder = mkdtempSync(join(tmpdir(), 'hz-web-'));
  const [key, cert] = [join(folder, 'key'), join(folder, 'cert')];
  const curve = ['-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes'];
  const names = `subjectAltName=${hosts.map((host) => `DNS:${host}`).join(',')}`;
  execFileSync(
    'openssl',
    ['req', '-x509', ...curve, '-keyout', key, '-out', cert, '-subj', '/CN=here', '-addext', names],
    { stdio: 'ignore' },
  );
  const [ca, secret] = [readFileSync(cert, 'utf8'), readFileSync(key, 'utf8')];
  rmSync(folder, { recursive: true });
  const all = new Map<string, Answer>();
  const asked: string[] = [];
  const server = createServer({ key: secret, cert: ca }, (request, response) => {
    const host = request.headers.host?.replace(/:\d+$/, '') ?? '';
    const at = `${host}${request.url}`;
    asked.push(at);
    const answer = all.get(at) ?? all.get(at.replace(/\?.*$/, '')) ?? says('', {}, 404);
    answer(request, response);
  });
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  return {
    asked,
    put: (address, answer) => void all.set(address, answer),
    ways: {
      port: (server.address() as AddressInfo).port,
      ca,
      find: async () => [{ address: '127.0.0.1', family: 4 }],
      isPublic: () => true,
    },
    away() {
      server.closeAllConnections();
      server.close();
    },
  };
}
