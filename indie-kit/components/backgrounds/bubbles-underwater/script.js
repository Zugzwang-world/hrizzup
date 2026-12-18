(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-bubbles-underwater').forEach((root) => {
    const canvas = root.querySelector('.ik-bubbles-underwater__canvas');
    const blow = root.querySelector('.ik-bubbles-underwater__blow');
    const ctx = canvas && canvas.getContext('2d');
    if (!ctx) return;

    const maxBubbles = Math.max(5, parseInt(root.dataset.ikMax, 10) || 70);
    const rate = Math.max(0.1, parseFloat(root.dataset.ikRate) || 1);
    let w = 0;
    let h = 0;
    let dpr = 1;
    let bubbles = [];
    let rings = [];
    let last = 0;
    let acc = 0;
    let raf = 0;
    let running = false;
    let visible = true;

    const rand = (a, b) => a + Math.random() * (b - a);

    const makeBubble = (x, y) => {
      const r = rand(3, 7) + Math.pow(Math.random(), 3) * 24;
      return {
        x: x === undefined ? rand(0, w) : x,
        y: y === undefined ? h + r + 4 : y,
        r,
        vy: 24 + r * 2.6 + rand(0, 20),
        amp: rand(4, 16),
        freq: rand(0.8, 2.2),
        ph: rand(0, 6.28),
        born: 0,
      };
    };

    const burst = (x, y, r) => {
      rings.push({ x, y, r, life: 0 });
      for (let i = 0; i < 6; i++) {
        const a = rand(0, 6.28);
        rings.push({ x, y, r: 1.6, life: 0, dx: Math.cos(a) * rand(20, 60), dy: Math.sin(a) * rand(20, 60), drop: true });
      }
    };

    const resize = () => {
      const rect = root.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = Math.max(50, Math.round(rect.width));
      h = Math.max(50, Math.round(rect.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      if (!bubbles.length) {
        for (let i = 0; i < 16; i++) bubbles.push(makeBubble(undefined, rand(0, h)));
      }
      draw();
    };

    const drawBubble = (b) => {
      const sway = Math.sin(b.born * b.freq + b.ph) * b.amp;
      const x = b.x + sway;
      ctx.beginPath();
      ctx.arc(x, b.y, b.r, 0, 6.2832);
      const g = ctx.createRadialGradient(x - b.r * 0.3, b.y - b.r * 0.35, b.r * 0.1, x, b.y, b.r);
      g.addColorStop(0, 'rgba(255,255,255,0.05)');
      g.addColorStop(0.75, 'rgba(255,255,255,0.12)');
      g.addColorStop(1, 'rgba(255,255,255,0.4)');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(x - b.r * 0.38, b.y - b.r * 0.4, b.r * 0.22, b.r * 0.12, -0.7, 0, 6.2832);
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fill();
      b.drawX = x;
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      for (const b of bubbles) drawBubble(b);
      for (const p of rings) {
        const t = p.life;
        ctx.globalAlpha = Math.max(0, 1 - t * 2.2);
        ctx.strokeStyle = '#fff';
        ctx.fillStyle = '#fff';
        if (p.drop) {
          ctx.beginPath();
          ctx.arc(p.x + p.dx * t, p.y + p.dy * t + 60 * t * t, p.r, 0, 6.2832);
          ctx.fill();
        } else {
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * (1 + t * 1.6), 0, 6.2832);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    };

    const step = (dt) => {
      acc += dt * rate;
      while (acc > 0.22 && bubbles.length < maxBubbles) {
        acc -= 0.22;
        bubbles.push(makeBubble());
      }
      if (acc > 0.22) acc = 0;
      for (const b of bubbles) {
        b.y -= b.vy * dt;
        b.born += dt;
      }
      bubbles = bubbles.filter((b) => b.y > -b.r - 6);
      for (const p of rings) p.life += dt * 1.6;
      rings = rings.filter((p) => p.life < 0.46);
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
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i];
        const bx = b.drawX === undefined ? b.x : b.drawX;
        if (Math.hypot(px - bx, py - b.y) <= b.r + 8) {
          burst(bx, b.y, b.r);
          bubbles.splice(i, 1);
          if (reduce.matches) draw();
          break;
        }
      }
    });

    if (blow) {
      blow.addEventListener('click', () => {
        const rect = blow.getBoundingClientRect();
        const rootRect = root.getBoundingClientRect();
        const cx = rect.left - rootRect.left + rect.width / 2;
        for (let i = 0; i < 14; i++) {
          const b = makeBubble(cx + rand(-40, 40), rect.top - rootRect.top + rand(-10, 10));
          b.r = rand(3, 14);
          b.vy = 40 + b.r * 3 + rand(0, 40);
          bubbles.push(b);
        }
        if (reduce.matches) draw(); else start();
      });
    }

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
