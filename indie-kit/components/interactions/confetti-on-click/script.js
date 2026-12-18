(() => {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-confetti-on-click').forEach((root) => {
    const canvas = root.querySelector('.ik-confetti-on-click__canvas');
    const count = root.querySelector('.ik-confetti-on-click__count b');
    if (!canvas) return;
    const g = canvas.getContext('2d');
    let pieces = [];
    let running = false;
    let last = 0;
    let yeses = parseInt(count && count.textContent, 10) || 0;
    let clearTimer = 0;

    const palette = () => {
      const cs = getComputedStyle(root);
      return [1, 2, 3, 4, 5].map((n) => cs.getPropertyValue(`--ik-c${n}`).trim()).filter(Boolean);
    };

    const fit = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(root.clientWidth * dpr);
      canvas.height = Math.round(root.clientHeight * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const paint = (p) => {
      g.save();
      g.globalAlpha = Math.max(0, Math.min(1, p.life * 1.6));
      g.translate(p.x, p.y);
      g.rotate(p.rot);
      g.fillStyle = p.color;
      if (p.shape === 0) g.fillRect(-p.size / 2, (-p.size / 4) * p.flip, p.size, (p.size / 2) * p.flip);
      else if (p.shape === 1) { g.beginPath(); g.arc(0, 0, p.size / 3, 0, Math.PI * 2); g.fill(); }
      else {
        g.beginPath();
        for (let i = 0; i < 5; i += 1) {
          const a = (i * 2 * Math.PI) / 5 - Math.PI / 2;
          const b = a + Math.PI / 5;
          g.lineTo(Math.cos(a) * p.size / 2, Math.sin(a) * p.size / 2);
          g.lineTo(Math.cos(b) * p.size / 5, Math.sin(b) * p.size / 5);
        }
        g.closePath();
        g.fill();
      }
      g.restore();
    };

    const frame = (now) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      g.clearRect(0, 0, root.clientWidth, root.clientHeight);
      pieces = pieces.filter((p) => p.life > 0 && p.y < root.clientHeight + 30);
      pieces.forEach((p) => {
        p.vy += 520 * dt;
        p.vx *= 1 - 1.4 * dt;
        p.vy *= 1 - 0.9 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.spin * dt;
        p.flip = Math.cos(now / 120 + p.phase);
        p.life -= dt / p.ttl;
        paint(p);
      });
      if (pieces.length && !document.hidden) requestAnimationFrame(frame);
      else { running = false; g.clearRect(0, 0, root.clientWidth, root.clientHeight); pieces = []; }
    };

    const burst = (x, y, n) => {
      fit();
      const colors = palette();
      const made = [];
      for (let i = 0; i < n; i += 1) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.15;
        const speed = 260 + Math.random() * 520;
        made.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          rot: Math.random() * 6,
          spin: (Math.random() - 0.5) * 14,
          size: 8 + Math.random() * 9,
          color: colors[i % colors.length] || '#f0f',
          shape: Math.floor(Math.random() * 3),
          phase: Math.random() * 6,
          flip: 1,
          life: 1,
          ttl: 1.8 + Math.random() * 1.3,
        });
      }
      if (reduced.matches) {
        // No flying: a calm ring of confetti appears around the click, then goes.
        fit();
        g.clearRect(0, 0, root.clientWidth, root.clientHeight);
        made.slice(0, 40).forEach((p, i) => {
          const a = (i / 40) * Math.PI * 2;
          const r = 50 + (i % 3) * 22;
          p.x = x + Math.cos(a) * r;
          p.y = y + Math.sin(a) * r;
          p.life = 1;
          p.flip = 1;
          paint(p);
        });
        clearTimeout(clearTimer);
        clearTimer = setTimeout(() => g.clearRect(0, 0, root.clientWidth, root.clientHeight), 1200);
        return;
      }
      pieces = pieces.concat(made);
      if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
    };

    root.querySelectorAll('[data-ik-burst]').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        const r = root.getBoundingClientRect();
        const b = btn.getBoundingClientRect();
        // A keyboard "click" has no pointer position, so burst from the button itself.
        const fromKeys = ev.detail === 0 || (ev.clientX === 0 && ev.clientY === 0);
        const x = (fromKeys ? b.left + b.width / 2 : ev.clientX) - r.left - root.clientLeft;
        const y = (fromKeys ? b.top + b.height / 2 : ev.clientY) - r.top - root.clientTop;
        burst(x, y, parseInt(btn.dataset.ikBurst, 10) || 90);
        yeses += 1;
        if (count) count.textContent = String(yeses);
      });
    });

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && pieces.length && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
    });
    window.addEventListener('resize', () => { if (!running) fit(); });
  });
})();
