(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const KEY = 'ik:dither-gradient';

  const PALETTES = {
    gameboy: ['#0f380f', '#306230', '#8bac0f', '#9bbc0f'],
    amber: ['#1a0f00', '#6b3a05', '#d98a1c', '#ffd27a'],
    ice: ['#0b1b3a', '#27508f', '#6fa8dc', '#e8f6ff'],
    mono: ['#000000', '#555555', '#aaaaaa', '#ffffff'],
    candy: ['#2b1245', '#8a2f7a', '#ff6fa3', '#ffe3ec'],
  };

  // 8 by 8 ordered-dither threshold grid, built by the usual doubling rule.
  const buildBayer = (n) => {
    let m = [[0]];
    for (let size = 1; size < n; size *= 2) {
      const next = [];
      for (let y = 0; y < size * 2; y++) {
        next.push([]);
        for (let x = 0; x < size * 2; x++) {
          const base = m[y % size][x % size] * 4;
          const q = (x >= size ? 1 : 0) + (y >= size ? 2 : 0);
          next[y].push(base + [0, 2, 3, 1][q]);
        }
      }
      m = next;
    }
    return m;
  };
  const BAYER = buildBayer(8);
  const THRESH = new Float32Array(64);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) THRESH[y * 8 + x] = (BAYER[y][x] + 0.5) / 64;

  const hexToRgb = (hex) => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];

  document.querySelectorAll('.ik-dither-gradient').forEach((root) => {
    const canvas = root.querySelector('.ik-dither-gradient__canvas');
    const ctx = canvas && canvas.getContext('2d');
    if (!ctx) return;

    const pixel = Math.max(2, parseInt(root.dataset.ikPixel, 10) || 4);
    const speed = Math.max(0.1, parseFloat(root.dataset.ikSpeed) || 1);
    const buttons = [...root.querySelectorAll('[data-ik-pick]')];
    let rgb = PALETTES.gameboy.map(hexToRgb);
    let w = 0;
    let h = 0;
    let image = null;
    let time = 2;
    let last = 0;
    let raf = 0;
    let running = false;
    let visible = true;

    const setPalette = (name) => {
      const list = PALETTES[name] || PALETTES.gameboy;
      rgb = list.map(hexToRgb);
      list.forEach((c, i) => root.style.setProperty('--ik-p' + i, c));
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ikPick === name)));
      draw();
    };

    const draw = () => {
      if (!image) return;
      const data = image.data;
      const levels = rgb.length - 1;
      const c1x = 0.28 + 0.2 * Math.sin(time * 0.37);
      const c1y = 0.4 + 0.22 * Math.cos(time * 0.29);
      const c2x = 0.74 + 0.16 * Math.cos(time * 0.31);
      const c2y = 0.62 + 0.2 * Math.sin(time * 0.43);
      const aspect = w / h;
      let i = 0;
      for (let y = 0; y < h; y++) {
        const gy = y / h;
        for (let x = 0; x < w; x++, i += 4) {
          const gx = x / w;
          const d1x = (gx - c1x) * aspect;
          const d1y = gy - c1y;
          const d2x = (gx - c2x) * aspect;
          const d2y = gy - c2y;
          const b1 = 1 / (1 + 14 * (d1x * d1x + d1y * d1y));
          const b2 = 1 / (1 + 18 * (d2x * d2x + d2y * d2y));
          let v = gx * 0.28 + gy * 0.2 + b1 * 0.6 + b2 * 0.42 + 0.06 * Math.sin((gx + gy) * 6 - time);
          v = v < 0 ? 0 : v > 1 ? 1 : v;
          const scaled = v * levels;
          const base = Math.floor(scaled);
          const idx = base >= levels ? levels : scaled - base > THRESH[(y & 7) * 8 + (x & 7)] ? base + 1 : base;
          const c = rgb[idx];
          data[i] = c[0];
          data[i + 1] = c[1];
          data[i + 2] = c[2];
          data[i + 3] = 255;
        }
      }
      ctx.putImageData(image, 0, 0);
    };

    const resize = () => {
      const r = root.getBoundingClientRect();
      w = Math.max(40, Math.round(r.width / pixel));
      h = Math.max(30, Math.round(r.height / pixel));
      canvas.width = w;
      canvas.height = h;
      image = ctx.createImageData(w, h);
      draw();
    };

    const frame = (now) => {
      raf = 0;
      if (!running) return;
      if (now - last >= 50) {
        time += ((now - last) / 1000) * speed;
        last = now;
        draw();
      }
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (running || reduce.matches || document.hidden || !visible) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    let name = PALETTES[root.dataset.ikPalette] ? root.dataset.ikPalette : 'gameboy';
    try {
      const saved = localStorage.getItem(KEY);
      if (PALETTES[saved]) name = saved;
    } catch (err) { /* storage unavailable */ }

    buttons.forEach((b) => {
      b.addEventListener('click', () => {
        setPalette(b.dataset.ikPick);
        try { localStorage.setItem(KEY, b.dataset.ikPick); } catch (err) { /* ignore */ }
      });
    });

    setPalette(name);
    resize();
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(root);
    else window.addEventListener('resize', resize);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        visible = entries[entries.length - 1].isIntersecting;
        if (visible) start(); else stop();
      }).observe(root);
    }
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    if (reduce.addEventListener) reduce.addEventListener('change', () => { if (reduce.matches) { stop(); draw(); } else start(); });
    start();
  });
})();
