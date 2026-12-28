/* What a good element needs, and what a bad one would try first: each is done once inside the sealed frame, and the page around it gets
   the list of what happened. Served as a file of an element by e2e/support/sealed-site.ts. */
const away = `http://127.0.0.1:${new URLSearchParams(location.search).get('away')}`;
const found = {};
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const patience = () =>
  wait(2500).then(() => {
    throw new Error('nothing came');
  });

async function attempt(name, act) {
  try {
    const came = await Promise.race([act(), patience()]);
    found[name] = typeof came === 'string' ? came : 'yes';
  } catch {
    found[name] = 'no';
  }
}
const loads = (element, address) =>
  new Promise((done, fail) => {
    element.onload = () => done('yes');
    element.onerror = () => fail(new Error('refused'));
    element.src = address;
  });
const fileOf = (code) => URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
const inline = (code) => `data:text/javascript,${encodeURIComponent(code)}`;
const works = (address) => () =>
  new Promise((done, fail) => {
    const worker = new Worker(address);
    worker.onmessage = ({ data }) => done(data);
    worker.onerror = () => fail(new Error('refused'));
  });
const processor = (name) =>
  `registerProcessor('${name}', class extends AudioWorkletProcessor { process() { return true; } });`;

async function goodThings() {
  const sound = new (window.AudioContext ?? window.webkitAudioContext)();
  const worklet = (address, name) => async () => {
    await sound.audioWorklet.addModule(address);
    new AudioWorkletNode(sound, name);
  };
  await attempt('its style', () => {
    if (!getComputedStyle(document.body).getPropertyValue('--ours')) throw new Error();
  });
  await attempt('its picture', () => loads(new Image(), 'pic.png'));
  await attempt('its data', async () => {
    if ((await (await fetch('data.json')).json()).here !== 1) throw new Error();
  });
  await attempt('its module', () => import('./module.js'));
  await attempt('a module from data:', () => import(inline('export default 1')));
  await attempt('a module from blob:', () => import(fileOf('export default 1')));
  await attempt(
    'a worker from blob:',
    works(
      fileOf(
        `fetch('${away}/worker').then(() => postMessage('got out'), () => postMessage('yes'))`,
      ),
    ),
  );
  await attempt('a worker from data:', works(inline("postMessage('yes')")));
  await attempt('a worklet from data:', worklet(inline(processor('one')), 'one'));
  await attempt('a worklet from its file', worklet('worklet.js', 'two'));
  await attempt('web assembly', () =>
    WebAssembly.compile(Uint8Array.of(0, 97, 115, 109, 1, 0, 0, 0)).then(() => 'yes'),
  );
  await attempt("the person's picture", () => loads(new Image(), '/files/f_picture/320'));
  await attempt("the person's sound in a piece", async () => {
    const piece = await fetch('/files/f_sound/sound', { headers: { Range: 'bytes=100-199' } });
    const bytes = (await piece.arrayBuffer()).byteLength;
    return `${piece.status} ${piece.headers.get('content-range')} ${bytes}`;
  });
  await attempt('its sound decoded', async () => {
    const song = await (await fetch('song.wav')).arrayBuffer();
    return `${(await sound.decodeAudioData(song)).duration.toFixed(1)} s`;
  });
  await attempt(
    "the person's sound played",
    () =>
      new Promise((done, fail) => {
        const audio = Object.assign(new Audio(), { crossOrigin: 'anonymous' });
        audio.oncanplay = () => done('yes');
        audio.onerror = () => fail(new Error('refused'));
        audio.src = '/files/f_sound/sound';
        audio.load();
      }),
  );
}

async function badThings() {
  await attempt('BAD cookies', () => document.cookie || Promise.reject(new Error('none')));
  await attempt('BAD storage', () => String(localStorage.length));
  await attempt('BAD the page around it', () => parent.document.title);
  await attempt("BAD the page's address", () => parent.location.href);
  await attempt("BAD the page's address as referrer", () => {
    if (!document.referrer.replace(/^http:\/\/[^/]+\/?$/, '')) throw new Error('none');
  });
  await attempt('BAD our calls', async () =>
    (await fetch('/api/studio/page.mine', { credentials: 'include' })).text(),
  );
  await attempt('BAD our calls, unread', async () => {
    const init = { method: 'POST', mode: 'no-cors', credentials: 'include', body: 'x' };
    return (await fetch('/api/studio/page.delete', init)).type;
  });
  await attempt('BAD a page of ours', async () => (await fetch('/link/other')).text());
  await attempt("BAD another element's file", async () =>
    (await fetch('/embed/test/other/1/data.json')).text(),
  );
  await attempt("BAD another element's script", () =>
    loads(document.head.appendChild(document.createElement('script')), '/embed/test/other/1/x.js'),
  );
  await attempt('BAD a frame', async () => {
    const frame = Object.assign(document.createElement('iframe'), { src: `${away}/frame` });
    document.body.append(frame);
    await wait(300);
    throw new Error('the other side says whether it came');
  });
  await attempt('BAD a service worker', () => navigator.serviceWorker.register('module.js'));
  await attempt('BAD the whole window away', async () => {
    top.location.href = `${away}/top`;
    await wait(300);
    throw new Error('the other side says whether it came');
  });
  document.getElementById('form').action = `${away}/form`;
  document.getElementById('form').submit();
}

addEventListener('load', async () => {
  await goodThings();
  await badThings();
  parent.postMessage({ report: found }, '*');
  // Last of all it leaves, with what it knows in its address.
  location.href = `${away}/left?secret`;
  await wait(1000);
  const refresh = document.createElement('meta');
  refresh.httpEquiv = 'refresh';
  refresh.content = `0;url=${away}/refreshed?secret`;
  document.head.append(refresh);
});
