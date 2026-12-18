(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-starfield-warp-canvas').forEach((root) => {
    const canvas = root.querySelector('.ik-starfield-warp-canvas__canvas');
    const button = root.querySelector('.ik-starfield-warp-canvas__engage');
    const readout = root.querySelector('.ik-starfield-warp-canvas__speed');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');

    const css = getComputedStyle(root);
    const token = (name, fallback) => css.getPropertyValue(name).trim() || fallback;
    const bg = token('--ik-bg', '#02030a');
    const colorCool = token('--ik-star', '#e8f4ff');
    const colorHot = token('--ik-star-hot', '#7fe9ff');

    const count = Math.max(40, parseInt(root.dataset.ikCount, 10) || 420);
    const cruise = parseFloat(root.dataset.ikCruise) || 0.3;
    const warp = parseFloat(root.dataset.ikWarp) || 3.4;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let speed = cruise;
    let target = cruise;
    let engaged = false;
    let raf = 0;
    let running = false;
    let last = 0;

    const stars = [];
    const seed = (s, anywhere) => {
      s.x = Math.random() * 2 - 1;
      s.y = Math.random() * 2 - 1;
      s.z = anywhere ? Math.random() * 0.97 + 0.03 : 1;
      s.hot = Math.random() < 0.22;
    };
    for (let i = 0; i < count; i += 1) {
      const s = { x: 0, y: 0, z: 1, hot: false };
      seed(s, true);
      stars.push(s);
    }

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, root.clientWidth);
      h = Math.max(1, root.clientHeight);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      if (!running) draw(0);
    };

    const draw = (dt) => {
      ctx.globalAlpha = running ? 0.32 : 1;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
      ctx.lineCap = 'round';
      const cx = w / 2;
      const cy = h / 2;
      const k = Math.max(w, h) * 0.5;
      const step = speed * dt * 0.2;
      const trail = 0.012 + speed * 0.045;
      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        s.z -= step;
        if (s.z <= 0.03) { seed(s, false); continue; }
        const x1 = cx + (s.x / s.z) * k;
        const y1 = cy + (s.y / s.z) * k;
        if (x1 < -20 || x1 > w + 20 || y1 < -20 || y1 > h + 20) { seed(s, false); continue; }
        const zp = Math.min(1.2, s.z + trail);
        const x0 = cx + (s.x / zp) * k;
        const y0 = cy + (s.y / zp) * k;
        const near = 1 - s.z;
        ctx.globalAlpha = Math.min(1, near * 1.5 + 0.15);
        ctx.strokeStyle = s.hot || engaged ? colorHot : colorCool;
        ctx.lineWidth = near * 2.4 + 0.5;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const frame = (now) => {
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      speed += (target - speed) * Math.min(1, dt * 2.5);
      draw(dt);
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

    if (button) {
      button.addEventListener('click', () => {
        engaged = !engaged;
        target = engaged ? warp : cruise;
        button.setAttribute('aria-pressed', String(engaged));
        button.textContent = engaged ? 'Drop to impulse' : 'Engage warp';
        if (readout) readout.textContent = engaged ? 'WARP 9' : 'IMPULSE 1';
        if (!running) { speed = target; draw(0); }
      });
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop(); else start();
    });
    reduce.addEventListener('change', () => {
      if (reduce.matches) { stop(); draw(0); } else start();
    });
    if (typeof ResizeObserver === 'function') new ResizeObserver(resize).observe(root);
    else window.addEventListener('resize', resize);

    resize();
    start();
  });
})();
