(() => {
  'use strict';

  const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const TAU = Math.PI * 2;

  // Three leaf outlines drawn in a unit box (tip up), each with a vein path.
  const makeShapes = () => {
    const outline = (fn) => {
      const p = new Path2D();
      for (let i = 0; i < 60; i += 1) {
        const a = (i / 60) * TAU;
        const [px, py] = fn(a);
        if (i === 0) p.moveTo(px, py); else p.lineTo(px, py);
      }
      p.closePath();
      return p;
    };
    const stem = (p) => { p.moveTo(0, 0.75); p.lineTo(0, 1.3); };

    const mapleVein = new Path2D();
    for (let k = 0; k < 5; k += 1) {
      const a = (k * TAU) / 5;
      mapleVein.moveTo(0, 0.25);
      mapleVein.lineTo(Math.sin(a) * 0.82, -Math.cos(a) * 0.82);
    }
    stem(mapleVein);
    const maple = {
      body: outline((a) => {
        const r = 0.34 + 0.66 * Math.pow(Math.abs(Math.cos(2.5 * a)), 1.4);
        return [r * Math.sin(a) * 0.95, -r * Math.cos(a) + 0.08];
      }),
      vein: mapleVein
    };

    const oakVein = new Path2D();
    oakVein.moveTo(0, 1.0);
    oakVein.lineTo(0, -0.8);
    [-0.45, -0.1, 0.25].forEach((y) => {
      oakVein.moveTo(0, y);
      oakVein.lineTo(0.3, y - 0.2);
      oakVein.moveTo(0, y);
      oakVein.lineTo(-0.3, y - 0.2);
    });
    stem(oakVein);
    const oak = {
      body: outline((a) => {
        const r = 0.8 + 0.18 * Math.sin(8 * a);
        return [r * Math.sin(a) * 0.58, -r * Math.cos(a) * 1.05];
      }),
      vein: oakVein
    };

    const birchVein = new Path2D();
    birchVein.moveTo(0, 0.9);
    birchVein.lineTo(0, -1.0);
    [-0.5, -0.1, 0.3].forEach((y) => {
      birchVein.moveTo(0, y + 0.25);
      birchVein.lineTo(0.3, y);
      birchVein.moveTo(0, y + 0.25);
      birchVein.lineTo(-0.3, y);
    });
    stem(birchVein);
    const birch = {
      body: outline((a) => {
        const tip = 1 + 0.3 * Math.pow(Math.max(0, Math.cos(a)), 5);
        const r = tip * (0.95 + 0.05 * Math.sin(14 * a));
        return [r * Math.sin(a) * 0.62, -r * Math.cos(a) * 0.9];
      }),
      vein: birchVein
    };
    return [maple, oak, birch];
  };

  document.querySelectorAll('.ik-falling-leaves-autumn').forEach((root) => {
    const canvas = root.querySelector('.ik-falling-leaves-autumn__canvas');
    const ctx = canvas && canvas.getContext('2d');
    if (!ctx || typeof Path2D !== 'function') return;
    const shapes = makeShapes();
    const maxLeaves = Math.max(6, parseInt(root.dataset.ikLeaves, 10) || 38);

    let w = 0;
    let h = 0;
    let leaves = [];
    let palette = [];
    let wind = 0;
    let gust = 0;
    let time = 0;
    let last = 0;
    let running = false;
    let raf = 0;
    let lastPx = null;

    const rand = (a, b) => a + Math.random() * (b - a);

    const spawn = (scatter) => ({
      x: rand(-20, w + 20),
      y: scatter ? rand(-20, h) : rand(-60, -20),
      size: rand(11, 26),
      vy: rand(26, 62),
      sway: rand(12, 34),
      freq: rand(0.6, 1.5),
      phase: rand(0, TAU),
      rot: rand(0, TAU),
      spin: rand(-1.2, 1.2),
      flip: rand(0, TAU),
      flipSpeed: rand(0.8, 2.4),
      color: Math.floor(Math.random() * 4),
      shape: Math.floor(Math.random() * 3),
      alpha: rand(0.78, 1)
    });

    const readPalette = () => {
      const cs = getComputedStyle(root);
      palette = [1, 2, 3, 4].map((n, i) => cs.getPropertyValue('--ik-leaf-' + n).trim() || ['#c0392b', '#e67e22', '#e9b52e', '#8c4a1c'][i]);
    };

    const resize = () => {
      w = root.clientWidth;
      h = root.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      readPalette();
      const count = Math.max(10, Math.min(maxLeaves, Math.round((w * h) / 12000)));
      leaves = Array.from({ length: count }, () => spawn(true));
    };

    const drawLeaf = (l) => {
      const s = shapes[l.shape];
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(l.rot);
      ctx.scale(l.size * Math.cos(l.flip) * 0.9 + (Math.cos(l.flip) >= 0 ? 1 : -1) * l.size * 0.1, l.size);
      ctx.globalAlpha = l.alpha;
      ctx.fillStyle = palette[l.color];
      ctx.fill(s.body);
      ctx.strokeStyle = 'rgba(40, 14, 4, 0.38)';
      ctx.lineWidth = 0.07;
      ctx.lineCap = 'round';
      ctx.stroke(s.vein);
      ctx.restore();
    };

    const paint = () => {
      ctx.clearRect(0, 0, w, h);
      leaves.forEach(drawLeaf);
    };

    const frame = (now) => {
      raf = 0;
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;
      gust *= Math.exp(-dt * 1.3);
      wind = 12 * Math.sin(time * 0.4) + gust;
      leaves.forEach((l, i) => {
        l.y += l.vy * dt;
        l.x += (Math.sin(time * l.freq + l.phase) * l.sway + wind) * dt;
        l.rot += (l.spin + wind * 0.01) * dt;
        l.flip += l.flipSpeed * dt;
        if (l.y > h - 8 + l.size * 0.4 || l.x < -40 || l.x > w + 40) leaves[i] = spawn(false);
      });
      paint();
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running || reduceQuery.matches || document.hidden || !w) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    // moving across the page stirs a little gust
    root.addEventListener('pointermove', (e) => {
      if (lastPx !== null) gust += Math.max(-60, Math.min(60, e.clientX - lastPx)) * 0.5;
      lastPx = e.clientX;
      gust = Math.max(-140, Math.min(140, gust));
    });
    root.addEventListener('pointerleave', () => { lastPx = null; });

    const setup = () => {
      stop();
      resize();
      paint();
      start();
    };
    let timer = 0;
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(setup, 120);
    };
    if (typeof ResizeObserver === 'function') {
      new ResizeObserver(onResize).observe(root);
    } else {
      window.addEventListener('resize', onResize);
    }
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    if (reduceQuery.addEventListener) reduceQuery.addEventListener('change', setup);
    setup();
  });
})();
