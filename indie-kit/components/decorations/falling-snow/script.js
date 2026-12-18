(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-falling-snow').forEach((root) => {
    const canvas = root.querySelector('.ik-falling-snow__canvas');
    const ctx = canvas && canvas.getContext('2d');
    if (!ctx) return;
    const toggle = root.querySelector('.ik-falling-snow__toggle');
    const densityInput = root.querySelector('.ik-falling-snow__density');
    const windInput = root.querySelector('.ik-falling-snow__wind');

    let density = parseInt(root.dataset.ikDensity, 10);
    if (Number.isNaN(density)) density = 160;
    let wind = parseFloat(root.dataset.ikWind);
    if (Number.isNaN(wind)) wind = 0.25;
    const flakeColor = getComputedStyle(root).getPropertyValue('--ik-flake').trim() || '#fff';

    let w = 1;
    let h = 1;
    let flakes = [];
    let raf = 0;
    let running = false;
    let last = 0;
    let on = true;
    let visible = true;

    const make = (anywhere) => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -8,
      r: 0.8 + Math.random() * Math.random() * 3.6,
      ph: Math.random() * 6.283,
      a: 0.45 + Math.random() * 0.55
    });

    const refill = () => {
      const target = Math.max(0, Math.round(density * (w * h) / (900 * 600)));
      while (flakes.length < target) flakes.push(make(true));
      flakes.length = Math.min(flakes.length, target);
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      if (!on) return;
      ctx.fillStyle = flakeColor;
      flakes.forEach((f) => {
        ctx.globalAlpha = f.a;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, 6.2832);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    };

    const resize = () => {
      const rect = root.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      refill();
      draw();
    };

    const step = (t) => {
      raf = 0;
      if (!running) return;
      const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
      last = t;
      flakes.forEach((f) => {
        f.ph += dt * (0.7 + f.r * 0.25);
        f.y += (16 + f.r * 15) * dt;
        f.x += (Math.sin(f.ph) * 12 + wind * 50 * (0.4 + f.r / 3)) * dt;
        if (f.y > h + 6) { f.y = -6; f.x = Math.random() * w; }
        if (f.x > w + 6) f.x = -6;
        if (f.x < -6) f.x = w + 6;
      });
      draw();
      raf = requestAnimationFrame(step);
    };

    const start = () => {
      if (running || reduce || !on || !visible || document.hidden) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(step);
    };
    const stop = () => {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        if (visible) start(); else stop();
      }).observe(root);
    }
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(root);
    else window.addEventListener('resize', resize);

    if (toggle) {
      toggle.addEventListener('click', () => {
        on = !on;
        toggle.setAttribute('aria-pressed', String(on));
        toggle.textContent = on ? 'snow: on' : 'snow: off';
        if (on) { draw(); start(); } else { stop(); draw(); }
      });
    }
    if (densityInput) {
      densityInput.value = String(density);
      densityInput.addEventListener('input', () => { density = Number(densityInput.value); refill(); draw(); });
    }
    if (windInput) {
      windInput.value = String(Math.round(wind * 100));
      windInput.addEventListener('input', () => { wind = Number(windInput.value) / 100; });
    }

    resize();
    start();
  });
})();
