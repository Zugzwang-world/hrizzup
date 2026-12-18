(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-water-caustics').forEach((root) => {
    const canvas = root.querySelector('.ik-water-caustics__canvas');
    const ctx = canvas && canvas.getContext('2d');
    if (!ctx) return;

    const pixel = Math.max(2, parseInt(root.dataset.ikPixel, 10) || 4);
    const speed = Math.max(0.1, parseFloat(root.dataset.ikSpeed) || 1);
    let w = 0;
    let h = 0;
    let image = null;
    let time = 3;
    let last = 0;
    let raf = 0;
    let running = false;
    let visible = true;
    let rgb = [216, 251, 255];

    const readColour = () => {
      const v = getComputedStyle(root).getPropertyValue('--ik-light').trim();
      const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(v);
      if (m) rgb = [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)];
    };

    const ridge = (v) => {
      const a = 1 - Math.abs(Math.sin(v));
      const a2 = a * a;
      const a4 = a2 * a2;
      return a4 * a4;
    };

    const draw = () => {
      const data = image.data;
      const k = 7 / w;
      let i = 0;
      for (let y = 0; y < h; y++) {
        const Y = y * k;
        const depth = 1 - 0.35 * (y / h);
        for (let x = 0; x < w; x++, i += 4) {
          const X = x * k;
          const u = X + 0.6 * Math.sin(Y * 1.3 + time) + 0.35 * Math.sin(X * 2.1 - time * 0.7);
          const v = Y + 0.6 * Math.sin(X * 1.1 - time * 0.9) + 0.35 * Math.sin(Y * 2.3 + time * 0.6);
          const sum = ridge(u * 1.7 + v * 0.9) + ridge(v * 1.9 - u * 1.1) + 0.6 * ridge((u + v) * 1.3);
          const a = Math.min(1, sum * 0.8) * depth;
          data[i] = rgb[0];
          data[i + 1] = rgb[1];
          data[i + 2] = rgb[2];
          data[i + 3] = a * 235;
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
      if (now - last >= 40) {
        time += ((now - last) / 1000) * speed * 0.9;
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

    readColour();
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
