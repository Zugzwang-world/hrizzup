(() => {
  'use strict';
  const P = 'ik-scrapbook-blinkie-wall';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const TRACKS = [
    { song: 'Moth Lullaby (for tiny radios)', artist: 'The Quiet Lanterns \u00b7 2019', len: 192 },
    { song: 'Jam on Toast', artist: 'Pocket Orchestra \u00b7 2021', len: 147 },
    { song: 'Rain Makes the Pavement Sing', artist: 'Dewdrop Trio \u00b7 2016', len: 228 }
  ];
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

  document.querySelectorAll(`.${P}`).forEach((root) => {
    // pretend player: visual only, no sound
    const card = root.querySelector(`.${P}__card`);
    const song = root.querySelector('[data-ik-song]');
    const artist = root.querySelector('[data-ik-artist]');
    const time = root.querySelector('[data-ik-time]');
    const length = root.querySelector('[data-ik-length]');
    const play = root.querySelector('[data-ik-play]');
    const next = root.querySelector('[data-ik-next]');
    let at = 0;
    let pos = 0;
    let timer = null;
    const show = () => {
      const t = TRACKS[at];
      if (song) song.textContent = t.song;
      if (artist) artist.textContent = t.artist;
      if (length) length.textContent = fmt(t.len);
      if (time) time.textContent = fmt(pos);
    };
    const stop = () => {
      clearInterval(timer);
      timer = null;
      if (card) card.classList.remove('is-playing');
      if (play) { play.setAttribute('aria-pressed', 'false'); play.textContent = 'play'; }
    };
    const start = () => {
      if (card) card.classList.add('is-playing');
      if (play) { play.setAttribute('aria-pressed', 'true'); play.textContent = 'pause'; }
      timer = setInterval(() => {
        pos += 1;
        if (pos >= TRACKS[at].len) { pos = 0; at = (at + 1) % TRACKS.length; }
        show();
      }, 1000);
    };
    if (play) play.addEventListener('click', () => { if (timer) stop(); else start(); });
    if (next) next.addEventListener('click', () => { at = (at + 1) % TRACKS.length; pos = 0; show(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && timer) stop(); });
    show();

    // pockets: draggable stamps and stickers, with arrow keys for everyone else
    const board = root.querySelector('[data-ik-board]');
    const items = [...root.querySelectorAll('[data-ik-drag]')];
    const reset = root.querySelector('[data-ik-reset]');
    if (board) {
      items.forEach((item) => {
        let grab = null;
        const place = (xPct, yPct) => {
          item.style.setProperty('--ik-x', `${clamp(xPct, 0, 92).toFixed(1)}%`);
          item.style.setProperty('--ik-y', `${clamp(yPct, 0, 90).toFixed(1)}%`);
        };
        const current = () => {
          const b = board.getBoundingClientRect();
          const r = item.getBoundingClientRect();
          return { x: ((r.left - b.left) / b.width) * 100, y: ((r.top - b.top) / b.height) * 100 };
        };
        item.addEventListener('pointerdown', (e) => {
          const b = board.getBoundingClientRect();
          const cur = current();
          grab = { dx: ((e.clientX - b.left) / b.width) * 100 - cur.x, dy: ((e.clientY - b.top) / b.height) * 100 - cur.y };
          item.setPointerCapture(e.pointerId);
          item.classList.add('is-dragging');
        });
        item.addEventListener('pointermove', (e) => {
          if (!grab) return;
          const b = board.getBoundingClientRect();
          place(((e.clientX - b.left) / b.width) * 100 - grab.dx, ((e.clientY - b.top) / b.height) * 100 - grab.dy);
        });
        const drop = () => { grab = null; item.classList.remove('is-dragging'); };
        item.addEventListener('pointerup', drop);
        item.addEventListener('pointercancel', drop);
        item.addEventListener('keydown', (e) => {
          const step = e.shiftKey ? 6 : 2;
          const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
          if (!moves[e.key]) return;
          e.preventDefault();
          const cur = current();
          place(cur.x + moves[e.key][0], cur.y + moves[e.key][1]);
        });
      });
      if (reset) {
        reset.addEventListener('click', () => {
          items.forEach((item) => { item.style.removeProperty('--ik-x'); item.style.removeProperty('--ik-y'); });
        });
      }
    }
    // reduced motion note: CSS stops every banner; nothing in script animates movement
    void reduce;
  });
})();
