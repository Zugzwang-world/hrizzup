(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  const hex = (text, fallback) => {
    let t = String(text || '').trim().replace('#', '');
    if (t.length === 3) t = t.replace(/./g, '$&$&');
    if (!/^[0-9a-f]{6}$/i.test(t)) return fallback;
    return [parseInt(t.slice(0, 2), 16), parseInt(t.slice(2, 4), 16), parseInt(t.slice(4, 6), 16)];
  };
  // The four ways to shuffle the red, green and blue channels of the palette.
  const SHUFFLES = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [0, 2, 1]];

  document.querySelectorAll('.ik-plasma-canvas').forEach((root) => {
    const canvas = root.querySelector('.ik-plasma-canvas__canvas');
    const button = root.querySelector('.ik-plasma-canvas__btn');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');

    const css = getComputedStyle(root);
    const stops = ['--ik-pal-1', '--ik-pal-2', '--ik-pal-3', '--ik-pal-4']
      .map((name, i) => hex(css.getPropertyValue(name), [[26, 10, 107], [212, 32, 143], [255, 179, 71], [32, 212, 200]][i]));
    const speed = parseFloat(css.getPropertyValue('--ik-speed')) || 1;
    const cols = Math.max(48, parseInt(root.dataset.ikCols, 10) || 128);

    // 256-entry colour table that loops smoothly through the four stops.
    const base = new Uint8Array(256 * 3);
    for (let i = 0; i < 256; i += 1) {
      const pos = (i / 256) * stops.length;
      const a = stops[Math.floor(pos) % stops.length];
      const b = stops[(Math.floor(pos) + 1) % stops.length];
      const f = pos - Math.floor(pos);
      const k = f * f * (3 - 2 * f);
      for (let c = 0; c < 3; c += 1) base[i * 3 + c] = a[c] + (b[c] - a[c]) * k;
    }
    let shuffle = 0;
    const lut = new Uint8Array(256 * 3);
    const buildLut = () => {
      const s = SHUFFLES[shuffle];
      for (let i = 0; i < 256; i += 1) {
        for (let c = 0; c < 3; c += 1) lut[i * 3 + c] = base[i * 3 + s[c]];
      }
    };
    buildLut();

    let rows = 80;
    let img = null;
    let raf = 0;
    let running = false;
    let t = 2;
    let last = 0;

    const size = () => {
      const w = Math.max(1, root.clientWidth);
      const h = Math.max(1, root.clientHeight);
      rows = Math.max(32, Math.round(cols * (h / w)));
      canvas.width = cols;
      canvas.height = rows;
      img = ctx.createImageData(cols, rows);
      render();
    };

    const render = () => {
      if (!img) return;
      const d = img.data;
      const cx = cols / 2;
      const cy = rows / 2;
      let p = 0;
      for (let y = 0; y < rows; y += 1) {
        const yy = y - cy;
        const wy = Math.sin(y * 0.09 + t * 1.3);
        for (let x = 0; x < cols; x += 1) {
          const xx = x - cx;
          const v =
            Math.sin(x * 0.07 + t) +
            wy +
            Math.sin((x + y) * 0.05 + t * 0.7) +
            Math.sin(Math.sqrt(xx * xx + yy * yy) * 0.1 - t * 1.1);
          // v runs from about -4 to 4; map it onto the 256-entry table.
          const idx = (((v + 4) * 32 + t * 14) | 0) & 255;
          d[p] = lut[idx * 3];
          d[p + 1] = lut[idx * 3 + 1];
          d[p + 2] = lut[idx * 3 + 2];
          d[p + 3] = 255;
          p += 4;
        }
      }
      ctx.putImageData(img, 0, 0);
    };

    const frame = (now) => {
      if (!running) return;
      t += Math.min(0.1, (now - last) / 1000) * speed;
      last = now;
      render();
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (running || reduce.matches || document.hidden) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    if (button) {
      button.addEventListener('click', () => {
        shuffle = (shuffle + 1) % SHUFFLES.length;
        buildLut();
        if (!running) render();
      });
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop(); else start();
    });
    reduce.addEventListener('change', () => {
      if (reduce.matches) stop(); else start();
    });
    if (typeof ResizeObserver === 'function') new ResizeObserver(size).observe(root);
    else window.addEventListener('resize', size);

    size();
    start();
  });
})();
