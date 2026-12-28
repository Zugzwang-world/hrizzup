/*
 * The studio without a connection: this phone keeps the last copy of each of its screens. The network always comes first; the copy
 * is only shown when there is none, and the changes that wait on this phone are put on it as always (lib/studio/draft.ts). It answers
 * nothing else: files, calls and code go their own way. Registered by components/studio/copy-here.ts.
 */
const COPIES = 'studio-copies-1';
const MOST = 16;

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name.startsWith('studio-copies-') && name !== COPIES) await caches.delete(name);
      }
      // The screen is asked for while this wakes up, so it costs nobody any time.
      await self.registration.navigationPreload?.enable();
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.mode !== 'navigate' || request.method !== 'GET') return;
  event.respondWith(screen(event));
});

/** Going from screen to screen fetches no page, and the first one was opened before this was here: a screen asks for its own copy. */
self.addEventListener('message', (event) => {
  const url = event.data?.keep;
  if (typeof url !== 'string' || !url.startsWith(`${self.location.origin}/studio`)) return;
  event.waitUntil(
    fetch(url, { headers: { accept: 'text/html' } })
      .then((answer) => keep(url, answer))
      .catch(() => {}),
  );
});

async function screen(event) {
  const { request } = event;
  try {
    const answer = (await event.preloadResponse) ?? (await fetch(request));
    event.waitUntil(keep(request.url, answer.clone()));
    return answer;
  } catch {
    return (await copyOf(request.url)) ?? nothing();
  }
}

const isHtml = (answer) =>
  answer.ok &&
  answer.type === 'basic' &&
  !answer.redirected &&
  (answer.headers.get('content-type') ?? '').includes('text/html');

async function keep(url, answer) {
  if (!isHtml(answer)) return;
  const copies = await caches.open(COPIES);
  // The newest goes to the end, so the ones nobody opens any more leave first.
  await copies.delete(url);
  await copies.put(url, answer);
  const all = await copies.keys();
  for (const old of all.slice(0, Math.max(0, all.length - MOST))) await copies.delete(old);
}

const copyOf = async (url) => (await caches.open(COPIES)).match(url, { ignoreVary: true });

const nothing = () =>
  new Response(
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>No connection</title>
<style>html{background:#121211;color:#f1efe8;font:1rem/1.5 system-ui,sans-serif}body{max-width:30rem;margin:0 auto;padding:22vh 24px}h1{font-size:1.75rem;line-height:1.15}a{color:inherit}</style>
<h1>No connection</h1><p>This screen opens by itself as soon as you’re back. Everything you did is kept on this phone.</p>
<script>addEventListener('online',()=>location.reload())</script></html>`,
    { status: 503, headers: { 'content-type': 'text/html; charset=utf-8' } },
  );
