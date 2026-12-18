(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Half-width katakana-style glyphs, digits and a few symbols: all plain Unicode.
  const GLYPHS = Array.from({ length: 46 }, (_, i) => String.fromCharCode(0xff66 + i))
    .concat('0123456789:.=*+-<>|'.split(''));

  document.querySelectorAll('.ik-matrix-rain-canvas').forEach((root) => {
    const canvas = root.querySelector('.ik-matrix-rain-canvas__canvas');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');

    const css = getComputedStyle(root);
    const token = (name, fallback) => css.getPropertyValue(name).trim() || fallback;
    const bg = token('--ik-bg', '#000a03');
    const tail = token('--ik-rain', '#18c24a');
    const head = token('--ik-rain-head', '#d6ffe0');
    const size = Math.max(10, parseInt(root.dataset.ikSize, 10) || 18);
    const fps = Math.max(4, parseInt(root.dataset.ikFps, 10) || 16);
    const interval = 1000 / fps;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let drops = [];
    let raf = 0;
    let running = false;
    let last = 0;
    let acc = 0;
    const pick = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, root.clientWidth);
      h = Math.max(1, root.clientHeight);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      const cols = Math.ceil(w / size);
      drops = Array.from({ length: cols }, () => ({
        y: Math.floor(Math.random() * -30),
        speed: Math.random() < 0.3 ? 2 : 1
      }));
      // Pre-roll so the first picture already has rain in it.
      for (let i = 0; i < 70; i += 1) step();
    };

    const step = () => {
      ctx.globalAlpha = 0.1;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
      ctx.font = `${size}px "Courier New", Courier, monospace`;
      ctx.textBaseline = 'top';
      const rows = Math.ceil(h / size);
      for (let c = 0; c < drops.length; c += 1) {
        const d = drops[c];
        const x = c * size;
        if (d.y >= 0 && d.y <= rows) {
          // The previous head turns into the green tail, the new head is bright.
          ctx.fillStyle = tail;
          ctx.fillText(pick(), x, (d.y - 1) * size);
          ctx.fillStyle = head;
          ctx.fillText(pick(), x, d.y * size);
        }
        d.y += d.speed === 2 && Math.random() < 0.5 ? 2 : 1;
        if (d.y * size > h + size * 4 && Math.random() > 0.96) {
          d.y = Math.floor(Math.random() * -12);
          d.speed = Math.random() < 0.3 ? 2 : 1;
        }
      }
    };

    const frame = (now) => {
      if (!running) return;
      acc += now - last;
      last = now;
      if (acc >= interval) {
        acc = acc % interval;
        step();
      }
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
    if (typeof ResizeObserver === 'function') new ResizeObserver(resize).observe(root);
    else window.addEventListener('resize', resize);

    resize();
    start();
  });
})();
