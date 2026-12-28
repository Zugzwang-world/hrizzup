/**
 * Looks at every byte a published page and its links send (`e2e/support/every-byte.ts`), on a build of this machine with the stand-in
 * store; the journey `studio-links.spec.ts` does the same on every preview, with the real database:
 *
 *   pnpm --filter @hrizzup/web build
 *   STUDIO_STORE=memory pnpm --filter @hrizzup/web start
 *   pnpm --filter @hrizzup/web studio-bytes [http://localhost:3000] [seed]
 */
import { type Asks, everyByte } from '../e2e/support/every-byte.ts';

const site = new URL(process.argv[2] ?? 'http://localhost:3000').origin;
const seed = Number(process.argv[3] ?? Date.now() % 100_000);

let cookie = '';
const asks: Asks = {
  async owner(name, input) {
    const response = await fetch(`${site}/api/studio/${name}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: site, cookie },
      body: JSON.stringify(input),
    });
    cookie = response.headers.get('set-cookie')?.split(';')[0] ?? cookie;
    const answer = (await response.json()) as Record<string, unknown>;
    if (answer.ok !== true) throw new Error(`${name}: ${answer.why}, ${answer.says}`);
    return answer;
  },
  async get(path, init) {
    const response = await fetch(site + path, { ...init, redirect: 'manual' });
    const headers = Object.fromEntries(response.headers.entries());
    return { status: response.status, headers, body: await response.text() };
  },
};

const { wrong, answers, found } = await everyByte(
  asks,
  `bytes_${seed}_${Date.now() % 10_000}`,
  seed,
);
console.log(
  `Seed ${seed}: ${answers} answers read, ${found} shown words found, ${wrong.length} wrong`,
);
for (const one of wrong.slice(0, 40)) console.log(`  ${one}`);
process.exitCode = wrong.length > 0 ? 1 : 0;
