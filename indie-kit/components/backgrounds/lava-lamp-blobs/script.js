(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Read #rgb or #rrggbb into [r, g, b]; anything else falls back.
  const hex = (text, fallback) => {
    let t = String(text || '').trim().replace('#', '');
    if (t.length === 3) t = t.replace(/./g, '$&$&');
    if (!/^[0-9a-f]{6}$/i.test(t)) return fallback;
    return [parseInt(t.slice(0, 2), 16), parseInt(t.slice(2, 4), 16), parseInt(t.slice(4, 6), 16)];
  };
  const smooth = (a, b, x) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };

  document.querySelectorAll('.ik-lava-lamp-blobs').forEach((root) => {
    const canvas = root.querySelector('.ik-lava-lamp-blobs__canvas');
    const range = root.querySelector('.ik-lava-lamp-blobs__range');
    const value = root.querySelector('.ik-lava-lamp-blobs__value');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');

    const css = getComputedStyle(root);
    const token = (name) => css.getPropertyValue(name);
    const top = hex(token('--ik-bg-top'), [59, 10, 84]);
    const bottom = hex(token('--ik-bg-bottom'), [20, 4, 31]);
    const edge = hex(token('--ik-wax-edge'), [255, 61, 127]);
    const core = hex(token('--ik-wax-core'), [255, 179, 64]);

    const res = Math.max(60, parseInt(root.dataset.ikRes, 10) || 150);
    const n = Math.max(3, parseInt(root.dataset.ikBlobs, 10) || 8);
    // Each blob: size, horizontal home, and the speeds and phases of its wobble.
    const blobs = Array.from({ length: n }, (_, i) => ({
      r: 0.1 + ((i * 37) % 7) * 0.014,
      x: 0.12 + ((i * 0.618) % 1) * 0.76,
      sy: 0.11 + ((i * 29) % 6) * 0.022,
      sx: 0.07 + ((i * 17) % 5) * 0.02,
      py: i * 2.1,
      px: i * 1.3 + 0.5
    }));

    let cw = 0;
    let ch = 0;
    let img = null;
    let t = 7;
    let heat = 1;
    let raf = 0;
    let running = false;
    let last = 0;

    const size = () => {
      const w = Math.max(1, root.clientWidth);
      const h = Math.max(1, root.clientHeight);
      cw = res;
      ch = Math.max(40, Math.round(res * (h / w)));
      canvas.width = cw;
      canvas.height = ch;
      img = ctx.createImageData(cw, ch);
      render();
    };

    const render = () => {
      if (!img) return;
      const aspect = cw / ch;
      const cx = [];
      const cy = [];
      for (let b = 0; b < blobs.length; b += 1) {
        const o = blobs[b];
        cx.push((o.x + Math.sin(t * o.sx + o.px) * 0.08) * aspect);
        cy.push(0.5 + Math.sin(t * o.sy + o.py) * 0.58);
      }
      const data = img.data;
      let p = 0;
      for (let j = 0; j < ch; j += 1) {
        const v = j / (ch - 1);
        const br = top[0] + (bottom[0] - top[0]) * v;
        const bgc = top[1] + (bottom[1] - top[1]) * v;
        const bb = top[2] + (bottom[2] - top[2]) * v;
        for (let i = 0; i < cw; i += 1) {
          const u = (i / (cw - 1)) * aspect;
          let f = 0;
          for (let b = 0; b < blobs.length; b += 1) {
            const dx = u - cx[b];
            const dy = v - cy[b];
            const r = blobs[b].r;
            f += (r * r) / (dx * dx + dy * dy + 0.0004);
          }
          const body = smooth(0.85, 1.15, f);
          const heart = smooth(1.2, 3.2, f);
          const glow = smooth(0.25, 0.85, f) * 0.28;
          const wr = edge[0] + (core[0] - edge[0]) * heart;
          const wg = edge[1] + (core[1] - edge[1]) * heart;
          const wb = edge[2] + (core[2] - edge[2]) * heart;
          const mix = Math.max(body, 0);
          data[p] = br + (edge[0] - br) * glow * (1 - body) + (wr - br) * mix;
          data[p + 1] = bgc + (edge[1] - bgc) * glow * (1 - body) + (wg - bgc) * mix;
          data[p + 2] = bb + (edge[2] - bb) * glow * (1 - body) + (wb - bb) * mix;
          data[p + 3] = 255;
          p += 4;
        }
      }
      ctx.putImageData(img, 0, 0);
    };

    const label = (x) => (x < 0.6 ? 'cool' : x < 1.4 ? 'medium' : x < 1.9 ? 'warm' : 'volcanic');
    if (range) {
      range.addEventListener('input', () => {
        heat = parseFloat(range.value) || 1;
        if (value) value.textContent = label(heat);
        if (!running) render();
      });
    }

    const frame = (now) => {
      if (!running) return;
      t += Math.min(0.1, (now - last) / 1000) * heat;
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
