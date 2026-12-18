(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const MAX_DROPS = 700;
  const MAX_RIPPLES = 90;

  document.querySelectorAll('.ik-rain-canvas').forEach((root) => {
    const canvas = root.querySelector('.ik-rain-canvas__canvas');
    const range = root.querySelector('.ik-rain-canvas__range');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');

    const css = getComputedStyle(root);
    const dropColor = css.getPropertyValue('--ik-drop').trim() || '#b8d4f2';
    const rippleColor = css.getPropertyValue('--ik-ripple').trim() || '#cfe2f8';
    const wind = parseFloat(root.dataset.ikWind);
    const slant = Number.isNaN(wind) ? 0.18 : wind;
    let density = parseFloat(root.dataset.ikDensity);
    if (Number.isNaN(density)) density = 0.5;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let running = false;
    let last = 0;
    const drops = [];
    const ripples = [];

    const makeDrop = (d, anywhere) => {
      const depth = Math.random();            // 0 far, 1 near
      d.depth = depth;
      d.x = Math.random() * (w + h * slant) - h * slant * 0.5;
      d.y = anywhere ? Math.random() * h : -20 - Math.random() * 120;
      d.len = 10 + depth * 18;
      d.vy = 520 + depth * 760;
      d.land = h * (0.8 + depth * 0.17);      // near drops land lower on the pavement
      return d;
    };

    const want = () => Math.round(MAX_DROPS * Math.pow(density, 1.2) * Math.min(1.4, (w * h) / 600000 + 0.35));
    const fit = () => {
      const n = Math.min(MAX_DROPS, want());
      while (drops.length < n) drops.push(makeDrop({}, true));
      if (drops.length > n) drops.length = n;
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, root.clientWidth);
      h = Math.max(1, root.clientHeight);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drops.length = 0;
      fit();
      draw();
    };

    const update = (dt) => {
      for (let i = 0; i < drops.length; i += 1) {
        const d = drops[i];
        d.y += d.vy * dt;
        d.x += d.vy * slant * dt;
        if (d.y >= d.land) {
          if (ripples.length < MAX_RIPPLES && d.x > 0 && d.x < w) {
            ripples.push({ x: d.x, y: d.land, r: 1, max: 6 + d.depth * 20, a: 0.2 + d.depth * 0.5 });
          }
          makeDrop(d, false);
        }
      }
      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const r = ripples[i];
        r.r += (14 + r.max) * dt * 1.6;
        if (r.r >= r.max) ripples.splice(i, 1);
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = 'round';
      ctx.strokeStyle = dropColor;
      for (let i = 0; i < drops.length; i += 1) {
        const d = drops[i];
        ctx.globalAlpha = 0.18 + d.depth * 0.5;
        ctx.lineWidth = 0.7 + d.depth * 1.1;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.len * slant, d.y - d.len);
        ctx.stroke();
      }
      ctx.strokeStyle = rippleColor;
      ctx.lineWidth = 1;
      for (let i = 0; i < ripples.length; i += 1) {
        const r = ripples[i];
        ctx.globalAlpha = r.a * (1 - r.r / r.max);
        ctx.beginPath();
        ctx.ellipse(r.x, r.y, Math.max(0, r.r), Math.max(0, r.r) * 0.32, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const frame = (now) => {
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      update(dt);
      draw();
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

    if (range) {
      range.value = String(density);
      range.addEventListener('input', () => {
        density = parseFloat(range.value) || 0;
        fit();
        if (!running) draw();
      });
    }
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
