import { studioEnabled } from '@/lib/env.ts';

/** The trial's own page: one real element, sealed, that says it is ready. Never merged. */
export const dynamic = 'force-dynamic';

export function GET(request: Request) {
  if (!studioEnabled()) return new Response(null, { status: 404 });
  const name = new URL(request.url).searchParams.get('of') ?? 'eleven-left';
  if (!/^[a-z0-9-]+$/.test(name)) return new Response(null, { status: 404 });
  if (name === 'plain') return page(PLAIN);
  return page(`<!doctype html><meta charset="utf-8"><title>Trial</title><style>body{margin:0;background:transparent}iframe{border:0;width:390px;height:390px;display:block}</style>
<iframe sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms" referrerpolicy="no-referrer"></iframe><script>
const frame = document.querySelector('iframe');
addEventListener('message', (e) => {
  if (e.source !== frame.contentWindow || !e.data || e.data.hz !== 1) return;
  const { port1, port2 } = new MessageChannel();
  port1.onmessage = ({ data }) => { if (data.do === 'ready') document.documentElement.dataset.ready = ''; };
  frame.contentWindow.postMessage({ hz: 1, do: 'start', mode: 'still', view: 'front', at: '', fill: {}, look: {}, files: {}, page: { light: 'light', ground: '#ffffff', ink: '#111111', colours: [] }, who: { name: 'Ada' }, docs: {}, kept: null, me: { owner: false }, room: { wide: 390, tall: 390, touch: false, calm: true }, can: [] }, '*', [port2]);
});
frame.src = '/embed/small/${name}/1/index.html';
</script>`);
}

const page = (html: string) =>
  new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });

/** Words, a soft ground and a drawing by the graphics card's stand-in, without any element's files. */
const PLAIN = `<!doctype html><meta charset="utf-8"><title>Trial</title><style>body{margin:0;font:28px/1.2 serif;background:linear-gradient(#e9dfca,#b5432a)}canvas{display:block;width:390px;height:195px}</style>
<p style="padding:20px;margin:0">We open when the first tram goes past. ¿Qué? 早い 🥐</p><canvas width="780" height="390"></canvas><script>
const gl = document.querySelector('canvas').getContext('webgl2');
document.documentElement.dataset.gl = gl ? 'yes' : 'no';
if (gl) { gl.clearColor(0.1, 0.4, 0.3, 1); gl.clear(gl.COLOR_BUFFER_BIT); }
document.fonts.ready.then(() => requestAnimationFrame(() => { document.documentElement.dataset.ready = ''; }));
</script>`;
