(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Each shape is drawn in a unit box centred on (0, 0).
  const SHAPES = {
    petal: (c) => {
      c.moveTo(0, -1);
      c.bezierCurveTo(0.95, -0.55, 0.7, 0.75, 0, 1);
      c.bezierCurveTo(-0.7, 0.75, -0.95, -0.55, 0, -1);
    },
    heart: (c) => {
      c.moveTo(0, 0.85);
      c.bezierCurveTo(-1.3, -0.1, -0.7, -1, 0, -0.4);
      c.bezierCurveTo(0.7, -1, 1.3, -0.1, 0, 0.85);
    },
    star: (c) => {
      for (let i = 0; i < 10; i += 1) {
        const r = i % 2 === 0 ? 1 : 0.45;
        const a = (Math.PI / 5) * i - Math.PI / 2;
        if (i === 0) c.moveTo(r * Math.cos(a), r * Math.sin(a));
        else c.lineTo(r * Math.cos(a), r * Math.sin(a));
      }
      c.closePath();
    },
    leaf: (c) => {
      c.moveTo(0, -1);
      c.quadraticCurveTo(1.1, -0.2, 0, 1);
      c.quadraticCurveTo(-1.1, -0.2, 0, -1);
    }
  };
  const COLORS = {
    petal: ['#ffc3d8', '#ffb0cd', '#ffd8e6', '#fff0f5'],
    heart: ['#ff6b8f', '#ff9db5', '#e63e6d', '#ffc2d1'],
    star: ['#ffe066', '#fff3a8', '#ffd24d', '#ffffff'],
    leaf: ['#e8892b', '#c0562a', '#f2b134', '#9c3d1e']
  };

  document.querySelectorAll('.ik-falling-shapes').forEach((root) => {
    const canvas = root.querySelector('.ik-falling-shapes__canvas');
    const ctx = canvas && canvas.getContext('2d');
    if (!ctx) return;
    const picks = [...root.querySelectorAll('.ik-falling-shapes__pick')];
    const countInput = root.querySelector('.ik-falling-shapes__count');
    const stopBtn = root.querySelector('.ik-falling-shapes__stop');

    let shape = SHAPES[root.dataset.ikShape] ? root.dataset.ikShape : 'petal';
    let count = parseInt(root.dataset.ikCount, 10);
    if (Number.isNaN(count)) count = 40;
    let w = 1;
    let h = 1;
    let items = [];
    let raf = 0;
    let running = false;
    let last = 0;
    let paused = false;
    let visible = true;

    const make = (anywhere) => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -20,
      s: 6 + Math.random() * 8,
      rot: Math.random() * 6.283,
      spin: (Math.random() - 0.5) * 2.2,
      ph: Math.random() * 6.283,
      flip: Math.random() * 6.283,
      fall: 26 + Math.random() * 34,
      c: Math.floor(Math.random() * 4),
      a: 0.75 + Math.random() * 0.25
    });

    const refill = () => {
      const target = Math.max(0, Math.round(count * (w * h) / (900 * 600)));
      while (items.length < target) items.push(make(true));
      items.length = Math.min(items.length, target);
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const palette = COLORS[shape];
      items.forEach((p) => {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(p.s * (0.35 + 0.65 * Math.abs(Math.cos(p.flip))), p.s);
        ctx.globalAlpha = p.a;
        ctx.fillStyle = palette[p.c];
        ctx.beginPath();
        SHAPES[shape](ctx);
        ctx.fill();
        ctx.restore();
      });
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
      items.forEach((p) => {
        p.ph += dt * 1.3;
        p.flip += dt * 2.4;
        p.rot += p.spin * dt;
        p.y += p.fall * dt;
        p.x += Math.sin(p.ph) * 22 * dt;
        if (p.y > h + 24) { p.y = -20; p.x = Math.random() * w; }
      });
      draw();
      raf = requestAnimationFrame(step);
    };

    const start = () => {
      if (running || reduce || paused || !visible || document.hidden) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(step);
    };
    const stop = () => {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    const setShape = (name) => {
      shape = name;
      root.dataset.ikShape = name;
      picks.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ikPick === name)));
      draw();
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

    picks.forEach((b) => b.addEventListener('click', () => setShape(b.dataset.ikPick)));
    if (countInput) {
      countInput.value = String(count);
      countInput.addEventListener('input', () => { count = Number(countInput.value); refill(); draw(); });
    }
    if (stopBtn) {
      stopBtn.addEventListener('click', () => {
        paused = !paused;
        stopBtn.setAttribute('aria-pressed', String(paused));
        stopBtn.textContent = paused ? 'resume' : 'pause';
        if (paused) stop(); else start();
      });
    }

    setShape(shape);
    resize();
    start();
  });
})();
