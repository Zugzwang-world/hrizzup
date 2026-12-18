(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-aurora-waves').forEach((root) => {
    const canvas = root.querySelector('.ik-aurora-waves__canvas');
    const ctx = canvas && canvas.getContext('2d');
    if (!ctx) return;

    const count = Math.min(5, Math.max(1, parseInt(root.dataset.ikRibbons, 10) || 3));
    const speed = Math.max(0.1, parseFloat(root.dataset.ikSpeed) || 1);
    const STEP = 3;
    let w = 0;
    let h = 0;
    let time = 14;
    let last = 0;
    let raf = 0;
    let running = false;
    let visible = true;
    let colours = [];

    const hexToRgb = (hex) => {
      const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex.trim());
      return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [80, 255, 170];
    };

    const readColours = () => {
      const cs = getComputedStyle(root);
      colours = [];
      for (let i = 0; i < count; i++) {
        const v = cs.getPropertyValue('--ik-ribbon-' + ((i % 3) + 1)) || '#4dffa8';
        colours.push(hexToRgb(v));
      }
    };

    const resize = () => {
      const r = root.getBoundingClientRect();
      w = Math.max(40, Math.round(r.width / 2));
      h = Math.max(40, Math.round(r.height / 2));
      canvas.width = w;
      canvas.height = h;
      draw();
    };

    const draw = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (let r = 0; r < count; r++) {
        const [cr, cg, cb] = colours[r];
        const grad = ctx.createLinearGradient(0, 0, 0, 1);
        grad.addColorStop(0, 'rgba(' + cr + ',' + cg + ',' + cb + ',0)');
        grad.addColorStop(0.55, 'rgba(' + cr + ',' + cg + ',' + cb + ',0.35)');
        grad.addColorStop(0.9, 'rgba(' + cr + ',' + cg + ',' + cb + ',0.95)');
        grad.addColorStop(1, 'rgba(' + cr + ',' + cg + ',' + cb + ',0.2)');
        ctx.fillStyle = grad;
        const base = h * (0.2 + r * 0.09);
        const ph = r * 1.9;
        for (let x = 0; x < w; x += STEP) {
          const top = base
            + Math.sin(x * 0.011 + time * 0.55 + ph) * h * 0.07
            + Math.sin(x * 0.027 - time * 0.4 + ph * 2) * h * 0.03;
          const height = h * (0.3 + 0.1 * Math.sin(x * 0.007 + time * 0.3 + ph));
          const rays = 0.72 + 0.28 * Math.sin(x * 0.31 + time * 0.8 + ph);
          const fade = 0.5 + 0.5 * Math.sin(x * 0.004 + time * 0.2 + ph * 1.3);
          ctx.globalAlpha = Math.max(0.05, 0.55 * rays * (0.35 + 0.65 * fade));
          ctx.setTransform(1, 0, 0, height, 0, top);
          ctx.fillRect(x, 0, STEP + 1, 1);
        }
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
    };

    const frame = (now) => {
      raf = 0;
      if (!running) return;
      if (now - last >= 33) {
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

    readColours();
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
    const onMotion = () => { if (reduce.matches) { stop(); draw(); } else start(); };
    if (reduce.addEventListener) reduce.addEventListener('change', onMotion);
    start();
  });
})();
