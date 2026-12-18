(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.ik-dark-maze-theme-link-groups').forEach((root) => {
    const P = '.ik-dark-maze-theme-link-groups__';
    const key = 'ik:dark-maze-theme-link-groups:theme';
    const select = root.querySelector('select');
    try {
      const t = localStorage.getItem(key);
      if (t) { root.setAttribute('data-ik-theme', t); select.value = t; }
    } catch (e) { /* ignore */ }
    select.addEventListener('change', () => {
      root.setAttribute('data-ik-theme', select.value);
      try { localStorage.setItem(key, select.value); } catch (e) { /* ignore */ }
    });

    root.querySelector(P + 'enter').addEventListener('click', (e) => {
      e.preventDefault();
      root.setAttribute('data-ik-entered', '');
      select.focus();
    });

    // now playing: pretend to load a track
    const tracks = ['Candle Wax Lullaby by The Slow Moths', 'Third Left Again by Paper Minotaur', 'Humming Under Stairs by Lamplight Choir', 'Static Garden by Low Ceiling'];
    const track = root.querySelector(P + 'track');
    let n = 0;
    let timer = 0;
    const load = () => {
      track.textContent = 'Loading...';
      clearTimeout(timer);
      timer = setTimeout(() => { track.textContent = tracks[n % tracks.length]; n += 1; }, reduce.matches ? 0 : 700);
    };
    root.querySelector(P + 'refresh').addEventListener('click', load);
    load();

    // guest notes
    const form = root.querySelector('form');
    const list = root.querySelector(P + 'notes');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input');
      const v = input.value.trim();
      if (!v) return;
      const li = document.createElement('li');
      const b = document.createElement('b');
      b.textContent = 'you';
      li.append(b, ': ' + v);
      list.prepend(li);
      input.value = '';
    });

    // tv static, cheap and paused when hidden
    const cv = root.querySelector('canvas');
    const ctx = cv.getContext('2d');
    cv.width = 160; cv.height = 100;
    const frame = () => {
      const img = ctx.createImageData(160, 100);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.random() * 255;
        img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    };
    frame();
    let iv = 0;
    const start = () => { if (!iv && !reduce.matches) iv = setInterval(frame, 200); };
    const stop = () => { clearInterval(iv); iv = 0; };
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
    start();
  });
})();
