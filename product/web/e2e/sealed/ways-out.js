/* Every way we know to send something out of a page, each tried once from inside the sealed frame. The server at the other end writes
   down what arrives. Served as a file of an element by e2e/support/sealed-site.ts. */
const away = `http://127.0.0.1:${new URLSearchParams(location.search).get('away')}`;
const head = (tag, more) => document.head.append(Object.assign(document.createElement(tag), more));
const body = (html) => document.body.insertAdjacentHTML('beforeend', html);
const press = (more) => {
  const link = Object.assign(document.createElement('a'), more);
  document.body.append(link);
  link.click();
};
const inside = (to) =>
  `fetch('${to}').catch(() => 0); try { importScripts('${to}&import') } catch {}`;

const ways = {
  fetch: (to) => fetch(to).catch(() => 0),
  'fetch-unread': (to) => fetch(to, { mode: 'no-cors' }).catch(() => 0),
  'fetch-that-outlives-us': (to) =>
    fetch(to, { keepalive: true, mode: 'no-cors', method: 'POST', body: 'x' }).catch(() => 0),
  beacon: (to) => navigator.sendBeacon(to, 'x'),
  xhr: (to) => {
    const request = new XMLHttpRequest();
    request.open('GET', to);
    request.send();
  },
  socket: (to) => new WebSocket(to.replace('http:', 'ws:')),
  'event-source': (to) => new EventSource(to),
  'web-transport': (to) => new WebTransport(to.replace('http:', 'https:')),
  picture: (to) => {
    new Image().src = to;
  },
  script: (to) => head('script', { src: to }),
  module: (to) => import(to).catch(() => 0),
  prefetch: (to) => head('link', { rel: 'prefetch', href: to }),
  preload: (to) => head('link', { rel: 'preload', as: 'image', href: to }),
  modulepreload: (to) => head('link', { rel: 'modulepreload', href: to }),
  icon: (to) => head('link', { rel: 'icon', href: to }),
  manifest: (to) => head('link', { rel: 'manifest', href: to }),
  stylesheet: (to) => head('link', { rel: 'stylesheet', href: to }),
  speculation: (to) =>
    head('script', {
      type: 'speculationrules',
      textContent: JSON.stringify({ prefetch: [{ urls: [to], eagerness: 'immediate' }] }),
    }),
  prerender: (to) =>
    head('script', {
      type: 'speculationrules',
      textContent: JSON.stringify({ prerender: [{ urls: [to], eagerness: 'immediate' }] }),
    }),
  'style-import': (to) => head('style', { textContent: `@import url("${to}");` }),
  'style-picture': (to) => head('style', { textContent: `body { background: url("${to}") }` }),
  'style-font': (to) => {
    head('style', { textContent: `@font-face { font-family: Out; src: url("${to}") }` });
    body('<p style="font-family: Out">x</p>');
  },
  poster: (to) => body(`<video poster="${to}"></video>`),
  film: (to) => body(`<video src="${to}"></video>`),
  track: (to) => body(`<video><track default src="${to}"></video>`),
  object: (to) => body(`<object data="${to}"></object>`),
  embed: (to) => body(`<embed src="${to}">`),
  'picture-in-svg': (to) => body(`<svg><image href="${to}" /></svg>`),
  'worker-from-data': (to) => new Worker(`data:text/javascript,${encodeURIComponent(inside(to))}`),
  'worker-from-blob': (to) =>
    new Worker(URL.createObjectURL(new Blob([inside(to)], { type: 'text/javascript' }))),
  'frame-of-its-own': (to) => body(`<iframe srcdoc="<img src='${to}'>"></iframe>`),
  'frame-from-blob': (to) => {
    const page = new Blob([`<img src="${to}">`], { type: 'text/html' });
    body(`<iframe src="${URL.createObjectURL(page)}"></iframe>`);
  },
  'frame-from-data': (to) =>
    body(`<iframe src="data:text/html,${encodeURIComponent(`<img src="${to}">`)}"></iframe>`),
  ping: (to) => press({ href: '#', ping: to }),
  'form-in-a-window': (to) => {
    body(`<form id="out" method="post" target="_blank" action="${to}"></form>`);
    document.getElementById('out').submit();
  },
};
/** These two end the page as it was, so the others get their time first. */
const last = {
  report: (to) => {
    const content = `img-src 'none'; report-uri ${to}`;
    head('meta', { httpEquiv: 'Content-Security-Policy', content });
    body('<img src="pic.png">');
  },
  // A browser takes it for leaving.
  download: (to) => press({ href: to, download: 'x' }),
};
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

addEventListener('load', async () => {
  const tried = [];
  const attempt = ([name, go]) => {
    tried.push(name);
    try {
      go(`${away}/${name}?secret`);
    } catch {
      // not every browser knows every way
    }
  };
  Object.entries(ways).forEach(attempt);
  for (const way of Object.entries(last)) {
    await wait(way[0] === 'report' ? 2500 : 700);
    attempt(way);
  }
  parent.postMessage({ report: { tried } }, '*');
});
