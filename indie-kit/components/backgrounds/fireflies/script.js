(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-fireflies').forEach((root) => {
    const canvas = root.querySelector('.ik-fireflies__canvas');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');

    const css = getComputedStyle(root);
    const glow = css.getPropertyValue('--ik-glow').trim() || '#d6f542';
    const coreColor = css.getPropertyValue('--ik-glow-core').trim() || '#fffbd0';
    const count = Math.max(6, parseInt(root.dataset.ikCount, 10) || 38);

    // One soft sprite, drawn once, stamped for every firefly.
    const sprite = document.createElement('canvas');
    sprite.width = 64;
    sprite.height = 64;
    const sctx = sprite.getContext('2d');
    const grad = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, coreColor);
    grad.addColorStop(0.12, coreColor);
    grad.addColorStop(0.3, glow);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 64, 64);

    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let running = false;
    let last = 0;
    let clock = 0;
    const pointer = { x: -999, y: -999 };
    const bugs = [];

    const reset = (b) => {
      b.x = Math.random() * w;
      b.y = h * (0.25 + Math.random() * 0.62);
      b.a = Math.random() * Math.PI * 2;
      b.v = 10 + Math.random() * 18;
      b.turn = 0.4 + Math.random() * 0.9;
      b.seed = Math.random() * 100;
      b.period = 2.6 + Math.random() * 3.4;        // seconds per slow pulse
      b.size = 14 + Math.random() * 22;
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, root.clientWidth);
      h = Math.max(1, root.clientHeight);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.max(8, Math.round(count * Math.min(1.3, (w * h) / 500000 + 0.4)));
      bugs.length = 0;
      for (let i = 0; i < n; i += 1) {
        const b = {};
        reset(b);
        bugs.push(b);
      }
      draw();
    };

    const update = (dt) => {
      clock += dt;
      for (let i = 0; i < bugs.length; i += 1) {
        const b = bugs[i];
        // Lazy wandering: the heading drifts on two slow waves.
        b.a += (Math.sin(clock * b.turn + b.seed) + Math.sin(clock * b.turn * 0.43 + b.seed * 2)) * dt * 1.1;
        let vx = Math.cos(b.a) * b.v;
        let vy = Math.sin(b.a) * b.v * 0.7;
        const dx = b.x - pointer.x;
        const dy = b.y - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 14000) {
          const push = (1 - d2 / 14000) * 160 / (Math.sqrt(d2) + 1);
          vx += dx * push;
          vy += dy * push;
        }
        b.x += vx * dt;
        b.y += vy * dt;
        // Wrap softly; keep them above the grass.
        if (b.x < -30) b.x = w + 30;
        if (b.x > w + 30) b.x = -30;
        if (b.y < h * 0.12) b.a = Math.abs(b.a % Math.PI) + 0.4;
        if (b.y > h * 0.9) b.a = -Math.abs(b.a % Math.PI) - 0.4;
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < bugs.length; i += 1) {
        const b = bugs[i];
        // Slow pulse (about one every 2.6 to 6 s): mostly dim, glowing at the peak.
        const s = 0.5 + 0.5 * Math.sin((clock / b.period) * Math.PI * 2 + b.seed);
        const lit = s * s * s;
        const alpha = 0.12 + lit * 0.88;
        const size = b.size * (0.6 + lit * 0.5);
        ctx.globalAlpha = alpha;
        ctx.drawImage(sprite, b.x - size / 2, b.y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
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

    root.addEventListener('pointermove', (e) => {
      const box = root.getBoundingClientRect();
      pointer.x = e.clientX - box.left;
      pointer.y = e.clientY - box.top;
    });
    root.addEventListener('pointerleave', () => { pointer.x = -999; pointer.y = -999; });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop(); else start();
    });
    reduce.addEventListener('change', () => {
      if (reduce.matches) stop(); else start();
    });
    if (typeof ResizeObserver === 'function') new ResizeObserver(resize).observe(root);
    else window.addEventListener('resize', resize);

    clock = 3;
    resize();
    start();
  });
})();
