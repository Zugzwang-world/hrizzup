(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  document.querySelectorAll('.ik-parallax-mouse-layers').forEach((root) => {
    const ease = clamp(Number(root.dataset.ikEase) || 0.08, 0.02, 0.5);
    const cur = { x: 0, y: 0 };
    const goal = { x: 0, y: 0 };
    let running = false;

    const paint = () => {
      root.style.setProperty('--ik-px', cur.x.toFixed(3));
      root.style.setProperty('--ik-py', cur.y.toFixed(3));
    };

    const tick = () => {
      cur.x += (goal.x - cur.x) * ease;
      cur.y += (goal.y - cur.y) * ease;
      paint();
      if (Math.abs(goal.x - cur.x) > 0.002 || Math.abs(goal.y - cur.y) > 0.002) {
        requestAnimationFrame(tick);
      } else {
        cur.x = goal.x;
        cur.y = goal.y;
        paint();
        running = false;
      }
    };

    const aim = (x, y) => {
      if (reduced.matches) return;
      goal.x = clamp(x, -1, 1);
      goal.y = clamp(y, -1, 1);
      if (!running) {
        running = true;
        requestAnimationFrame(tick);
      }
    };

    root.addEventListener('pointermove', (e) => {
      const r = root.getBoundingClientRect();
      aim(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    });
    root.addEventListener('pointerleave', () => aim(0, 0));

    root.addEventListener('keydown', (e) => {
      if (e.target !== root) return;
      const moves = { ArrowLeft: [-0.5, 0], ArrowRight: [0.5, 0], ArrowUp: [0, -0.5], ArrowDown: [0, 0.5] };
      const m = moves[e.key];
      if (!m) {
        if (e.key === 'Home' || e.key === '0') aim(0, 0);
        return;
      }
      e.preventDefault();
      aim(goal.x + m[0], goal.y + m[1]);
    });

    reduced.addEventListener('change', () => { if (reduced.matches) aim(0, 0); });
  });
})();
