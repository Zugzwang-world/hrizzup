(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-tv-static-noise').forEach((root) => {
    const canvas = root.querySelector('.ik-tv-static-noise__canvas');
    const buttons = [...root.querySelectorAll('[data-ik-set]')];
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');

    const fps = Math.max(2, Math.min(12, parseInt(root.dataset.ikFps, 10) || 10));
    const interval = 1000 / fps;
    const COLS = 180;                       // the noise grid is small on purpose: chunky grain
    let rows = 100;
    let img = null;
    let raf = 0;
    let running = false;
    let last = 0;

    const size = () => {
      const w = Math.max(1, root.clientWidth);
      const h = Math.max(1, root.clientHeight);
      rows = Math.max(40, Math.round(COLS * (h / w)));
      canvas.width = COLS;
      canvas.height = rows;
      img = ctx.createImageData(COLS, rows);
      grain();
    };

    const grain = () => {
      if (!img) return;
      const d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        // Mostly mid-grey grain with a few bright flecks, like a weak antenna.
        const v = Math.random() < 0.04 ? 255 : 40 + Math.random() * 190;
        d[i] = v;
        d[i + 1] = v;
        d[i + 2] = v;
        d[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    };

    const frame = (now) => {
      if (!running) return;
      if (now - last >= interval) {
        last = now;
        grain();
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

    const setMode = (mode) => {
      root.dataset.ikMode = mode;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ikSet === mode)));
    };
    buttons.forEach((b) => b.addEventListener('click', () => setMode(b.dataset.ikSet)));
    setMode(root.dataset.ikMode || 'snow');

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
