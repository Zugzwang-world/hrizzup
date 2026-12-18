(() => {
  'use strict';

  const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-spotlight-follow').forEach((root) => {
    const sizeInput = root.querySelector('.ik-spotlight-follow__size');
    const wanderInput = root.querySelector('.ik-spotlight-follow__wander');
    const idleMs = parseInt(root.dataset.ikIdle, 10) || 2500;
    const startRadius = parseInt(root.dataset.ikRadius, 10) || 170;

    let w = root.clientWidth;
    let h = root.clientHeight;
    let x = w * 0.62;
    let y = h * 0.4;
    let tx = x;
    let ty = y;
    let lastMove = -Infinity;
    let lastFrame = 0;
    let raf = 0;

    const apply = () => {
      root.style.setProperty('--ik-x', x.toFixed(1) + 'px');
      root.style.setProperty('--ik-y', y.toFixed(1) + 'px');
    };
    const wandering = () => !reduceQuery.matches && (!wanderInput || wanderInput.checked);

    const step = (now) => {
      raf = 0;
      if (document.hidden) return;
      const dt = Math.min(0.05, (now - lastFrame) / 1000);
      lastFrame = now;
      if (wandering() && now - lastMove > idleMs) {
        tx = w * (0.5 + 0.36 * Math.sin(now * 0.00041));
        ty = h * (0.45 + 0.32 * Math.sin(now * 0.00057 + 1.3));
      }
      const k = 1 - Math.exp(-dt * 7);
      x += (tx - x) * k;
      y += (ty - y) * k;
      apply();
      const moving = Math.abs(tx - x) > 0.4 || Math.abs(ty - y) > 0.4;
      if (moving || wandering()) raf = requestAnimationFrame(step);
    };
    const start = () => {
      if (raf || document.hidden) return;
      lastFrame = performance.now();
      raf = requestAnimationFrame(step);
    };

    const aim = (px, py) => {
      const rect = root.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      tx = Math.max(0, Math.min(w, px - rect.left));
      ty = Math.max(0, Math.min(h, py - rect.top));
      lastMove = performance.now();
      if (reduceQuery.matches) {
        x = tx;
        y = ty;
        apply();
      } else {
        start();
      }
    };

    root.addEventListener('pointermove', (e) => aim(e.clientX, e.clientY));
    root.addEventListener('pointerdown', (e) => aim(e.clientX, e.clientY));

    root.addEventListener('keydown', (e) => {
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      const move = { ArrowLeft: [-56, 0], ArrowRight: [56, 0], ArrowUp: [0, -56], ArrowDown: [0, 56] }[e.key];
      if (!move) return;
      e.preventDefault();
      const rect = root.getBoundingClientRect();
      aim(rect.left + tx + move[0], rect.top + ty + move[1]);
    });

    if (sizeInput) {
      sizeInput.addEventListener('input', () => {
        root.style.setProperty('--ik-radius', sizeInput.value + 'px');
      });
      sizeInput.value = String(startRadius);
    }
    root.style.setProperty('--ik-radius', startRadius + 'px');
    if (wanderInput) wanderInput.addEventListener('change', start);
    window.addEventListener('resize', () => {
      w = root.clientWidth;
      h = root.clientHeight;
    });
    document.addEventListener('visibilitychange', start);
    if (reduceQuery.addEventListener) reduceQuery.addEventListener('change', start);

    apply();
    start();
  });
})();
