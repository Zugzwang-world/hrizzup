(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-confetti-drift').forEach((root) => {
    const canvas = root.querySelector('.ik-confetti-drift__canvas');
    const pop = root.querySelector('.ik-confetti-drift__pop');
    const ctx = canvas && canvas.getContext('2d');
    if (!ctx) return;

    const count = Math.min(300, Math.max(10, parseInt(root.dataset.ikCount, 10) || 80));
    const speed = Math.max(0.1, parseFloat(root.dataset.ikSpeed) || 1);
    let w = 0;
    let h = 0;
    let dpr = 1;
    let pieces = [];
    let colours = ['#ff5d73', '#ffd23f', '#3ddc97', '#4cc9f0', '#ffffff'];
    let last = 0;
    let raf = 0;
    let running = false;
    let visible = true;

    const rand = (a, b) => a + Math.random() * (b - a);
    const KINDS = ['rect', 'rect', 'circle', 'squiggle', 'triangle'];

    const readColours = () => {
      const cs = getComputedStyle(root);
      const list = [];
      for (let i = 1; i <= 5; i++) {
        const v = cs.getPropertyValue('--ik-c' + i).trim();
        if (v) list.push(v);
      }
      if (list.length) colours = list;
    };

    const make = (x, y) => ({
      x: x === undefined ? rand(0, w) : x,
      y: y === undefined ? rand(-h * 0.2, h) : y,
      vx: 0,
      vy: rand(22, 55),
      sway: rand(10, 34),
      swayF: rand(0.6, 1.6),
      ph: rand(0, 6.28),
      t: rand(0, 20),
      rot: rand(0, 6.28),
      spin: rand(-1.6, 1.6),
      flip: rand(0, 6.28),
      flipF: rand(1.5, 4),
      size: rand(6, 12),
      kind: KINDS[Math.floor(rand(0, KINDS.length))],
      colour: colours[Math.floor(rand(0, colours.length))],
      extra: false,
    });

    const resize = () => {
      const rect = root.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = Math.max(50, Math.round(rect.width));
      h = Math.max(50, Math.round(rect.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      if (!pieces.length) for (let i = 0; i < count; i++) pieces.push(make());
      draw();
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      for (const p of pieces) {
        const x = p.x + Math.sin(p.t * p.swayF + p.ph) * p.sway;
        ctx.save();
        ctx.translate(x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, Math.cos(p.flip));
        ctx.fillStyle = p.colour;
        ctx.strokeStyle = p.colour;
        const s = p.size;
        if (p.kind === 'rect') {
          ctx.fillRect(-s / 2, -s / 3, s, s * 0.66);
        } else if (p.kind === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, s / 2.4, 0, 6.2832);
          ctx.fill();
        } else if (p.kind === 'triangle') {
          ctx.beginPath();
          ctx.moveTo(0, -s / 2);
          ctx.lineTo(s / 2, s / 2);
          ctx.lineTo(-s / 2, s / 2);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.lineWidth = 2.2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(-s, 0);
          ctx.quadraticCurveTo(-s / 2, -s / 1.5, 0, 0);
          ctx.quadraticCurveTo(s / 2, s / 1.5, s, 0);
          ctx.stroke();
        }
        ctx.restore();
      }
    };

    const step = (dt) => {
      for (let i = pieces.length - 1; i >= 0; i--) {
        const p = pieces[i];
        p.t += dt * speed;
        p.x += p.vx * dt;
        p.y += (p.vy * speed + (p.vyBurst || 0)) * dt;
        p.vx *= Math.pow(0.35, dt);
        if (p.vyBurst) p.vyBurst *= Math.pow(0.3, dt);
        p.rot += p.spin * dt * speed;
        p.flip += p.flipF * dt * speed;
        if (p.y > h + 20) {
          if (p.extra) pieces.splice(i, 1);
          else { p.y = -20; p.x = rand(0, w); p.vx = 0; p.vyBurst = 0; }
        }
      }
    };

    const burst = (x, y) => {
      for (let i = 0; i < 42; i++) {
        const p = make(x, y);
        const a = rand(-Math.PI, 0);
        const v = rand(120, 460);
        p.vx = Math.cos(a) * v;
        p.vyBurst = Math.sin(a) * v;
        p.extra = true;
        pieces.push(p);
      }
      if (pieces.length > count + 200) pieces.splice(count, pieces.length - count - 200);
      if (reduce.matches) {
        for (const p of pieces) if (p.extra) { p.x += p.vx * 0.5; p.y += (p.vyBurst || 0) * 0.5 + 60; p.vx = 0; p.vyBurst = 0; }
        draw();
      } else start();
    };

    const frame = (now) => {
      raf = 0;
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      step(dt);
      draw();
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

    canvas.addEventListener('pointerdown', (e) => {
      const rect = canvas.getBoundingClientRect();
      burst(e.clientX - rect.left, e.clientY - rect.top);
    });
    if (pop) {
      pop.addEventListener('click', () => {
        const rect = pop.getBoundingClientRect();
        const rootRect = root.getBoundingClientRect();
        burst(rect.left - rootRect.left + rect.width / 2, rect.top - rootRect.top);
      });
    }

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
    if (reduce.addEventListener) reduce.addEventListener('change', () => { if (reduce.matches) { stop(); draw(); } else start(); });
    start();
  });
})();
