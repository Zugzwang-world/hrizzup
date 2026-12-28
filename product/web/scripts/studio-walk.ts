/**
 * Walks through the builder's calls as two browsers would, against a development server with the stand-in store:
 *
 *   STUDIO_STORE=memory pnpm --filter @hrizzup/web dev
 *   pnpm --filter @hrizzup/web studio-walk [http://localhost:3000]
 *
 * It starts a page of its own, changes it, takes a change back, sends a picture, publishes, makes a private link that hides one
 * thing, and reads both addresses as a visitor. It stops at the first thing that isn't as it should be.
 */
import { strict as assert } from 'node:assert';
import { emptyPage, newId, type Op, type Page } from '@hrizzup/page';
import sharp from 'sharp';
import type { Done } from '../lib/studio/call.ts';
import type { CallIn, CallName } from '../lib/studio/calls/index.ts';

const site = new URL(process.argv[2] ?? 'http://localhost:3000').origin;

function browser() {
  let cookie = '';
  const send = (path: string, init: RequestInit) =>
    fetch(site + path, { ...init, headers: { ...init.headers, cookie, origin: site } });
  async function call<N extends CallName>(name: N, input: CallIn<N>) {
    const response = await send(`/api/studio/${name}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    cookie = response.headers.get('set-cookie')?.split(';')[0] ?? cookie;
    const answer = (await response.json()) as Done<N>;
    if (!answer.ok) throw new Error(`${name}: ${answer.why}, ${answer.says}`);
    return answer;
  }
  return { call, send };
}

const step = (says: string, ...ops: Op[]) => ({ ref: newId('step'), says, ops });
const texts = (page: Page) => page.things.map((one) => (one.fill as { text?: string }).text);

async function main() {
  const owner = browser();
  const visitor = browser();
  const band = newId('band');
  const words = (id: string, text: string, y: number): Op => ({
    do: 'add',
    in: 'things',
    one: {
      id,
      band,
      is: 'own/words',
      ver: 1,
      fill: { text: text },
      look: {},
      at: { phone: { x: 24, y, w: 300, h: 60, r: 0 } },
    },
  });

  const { id } = await owner.call('page.start', { page: emptyPage('person', 'Ada') });
  console.log('Started a page');

  const [open, secret] = [newId('thing'), newId('thing')];
  const added = await owner.call('steps.add', {
    id,
    base: 0,
    steps: [
      step('Band added', { do: 'add', in: 'bands', one: { id: band, room: '', way: 'free' } }),
      step('Words added', words(open, 'Hello', 40)),
      step('Words added', words(secret, 'Only for some', 120)),
      step('Name changed', { do: 'set', at: 'name', to: 'Somebody' }),
    ],
  });
  assert.deepEqual([added.rev, added.refused], [4, []]);
  const undone = await owner.call('steps.undo', { id, base: 4, n: 4 });
  assert.equal(undone.page?.name, 'Ada');
  console.log('Made four changes and took the last one back');

  const picture = await sharp({
    create: { width: 1200, height: 800, channels: 3, background: '#b03020' },
  })
    .jpeg()
    .toBuffer();
  const file = newId('file');
  const { put } = await owner.call('files.send', {
    id,
    file,
    sort: 'picture',
    bytes: picture.byteLength,
    type: 'image/jpeg',
  });
  const init = { method: 'PUT', headers: put.headers, body: new Uint8Array(picture) };
  assert.equal((await visitor.send(put.url, init)).status, 404);
  assert.equal((await owner.send(put.url, init)).status, 200);
  const { file: facts } = await owner.call('files.done', { id, file });
  assert.deepEqual([facts.wide, facts.tall], [1200, 800]);
  const served = await visitor.send(facts.url, { headers: { range: 'bytes=0-3' } });
  assert.deepEqual([served.status, await served.text()], [206, 'RIFF']);
  assert.equal(served.headers.get('access-control-allow-origin'), '*');
  const whole = await visitor.send(facts.url, {});
  assert.equal(whole.headers.get('cache-control'), 'public, max-age=31536000, immutable');
  console.log(`Sent a picture and read it back in ${facts.sizes?.length} widths`);

  const name = `walk_${Date.now().toString(36)}`;
  const { address } = await owner.call('page.publish', { id, name });
  const { link } = await owner.call('links.make', {
    id,
    name: 'Work',
    show: [open],
    hide: [secret],
  });
  console.log(`Published at ${address}, with a private link beside it`);

  const main = await visitor.call('page.read', { name });
  assert.deepEqual(texts(main.page), ['Hello', 'Only for some']);
  const some = await visitor.call('links.read', { code: link.code ?? '' });
  assert.deepEqual(texts(some.page), ['Hello']);
  assert.doesNotMatch(JSON.stringify(some), new RegExp(`Only for some|${secret}`));
  console.log('The main address shows both, the private link only one, and nothing says so');

  await owner.call('links.off', { id, link: link.id });
  await assert.rejects(visitor.call('links.read', { code: link.code ?? '' }), /gone/);
  await assert.rejects(visitor.call('page.get', { id }), /not-yours/);
  console.log('Closed, the link is dead at once; and nobody else can open the draft');
}

await main();
