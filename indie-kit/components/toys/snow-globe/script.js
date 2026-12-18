(() => {
  'use strict';
  const KEY = 'ik:snow-globe';
  // Must match the ground path drawn in the scene (index.html).
  const GROUND = [[0, 80], [18, 76], [38, 79], [60, 75], [80, 78], [100, 76]];
  const STILL = [
    'Hush. Everything in Hollowbrook is holding its breath.',
    'Quiet again. The baker has gone back to bed. Standing up.',
    'Settled. The snowman looks very pleased with himself.',
  ];
  const STORM = ['Blizzard! Hold onto your hat, Hollowbrook!', 'Whoa, whoa, WHOA. That one was a good shake.'];
  const FLURRY = ['The snow is thinking about settling down...', 'Flakes drifting. The chimney keeps puffing along.'];

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const groundY = (x) => {
    for (let i = 1; i < GROUND.length; i += 1) {
      if (x <= GROUND[i][0]) {
        const [x0, y0] = GROUND[i - 1];
        const [x1, y1] = GROUND[i];
        return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
      }
    }
    return GROUND[GROUND.length - 1][1];
  };

  document.querySelectorAll('.ik-snow-globe').forEach((root) => {
    const q = (name) => root.querySelector(`.ik-snow-globe__${name}`);
    const piece = q('piece');
    const sphere = q('sphere');
    const canvas = q('snow');
    const shakeBtn = q('shake');
    const settleBtn = q('settle');
    const countEl = q('count');
    const statusEl = q('status');
    const ctx = canvas && canvas.getContext('2d');
    if (!piece || !sphere || !ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const total = clamp(parseInt(root.dataset.ikFlakes, 10) || 280, 40, 600);
    const flakeColor = getComputedStyle(root).getPropertyValue('--ik-flake').trim() || '#ffffff';

    let shakes = 0;
    try { shakes = parseInt(localStorage.getItem(KEY), 10) || 0; } catch (err) { shakes = 0; }
    if (countEl) countEl.textContent = String(shakes);

    const flakes = [];
    let agit = 0;
    let shakeT = 0;
    let time = 0;
    let raf = 0;
    let last = 0;
    let mode = 'still';
    let drag = null;
    let justDragged = false;
    let calmTimer = 0;
    const off = { x: 0, y: 0 };

    function restHeight(f) {
      let y = groundY(f.x) + f.rd;
      const lim = 47.2 - f.r;
      const dx = f.x - 50;
      const maxY = 50 + Math.sqrt(Math.max(0, lim * lim - dx * dx));
      if (y > maxY) y = maxY;
      return y;
    }

    for (let i = 0; i < total; i += 1) {
      const r = 0.5 + Math.random() * 1.1;
      const f = {
        x: 14 + Math.random() * 72,
        y: 0,
        vx: 0,
        vy: 0,
        r,
        ph: Math.random() * 6.283,
        fall: 7 + r * 4,
        rd: -1.6 + Math.random() * 2,
        rest: true,
      };
      f.y = restHeight(f);
      flakes.push(f);
    }

    function sizeCanvas() {
      const w = canvas.clientWidth || 380;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(w * dpr);
      ctx.setTransform(canvas.width / 100, 0, 0, canvas.height / 100, 0, 0);
      draw();
    }

    function draw() {
      ctx.clearRect(0, 0, 100, 100);
      ctx.fillStyle = flakeColor;
      ctx.globalAlpha = 0.95;
      ctx.beginPath();
      flakes.forEach((f) => {
        ctx.moveTo(f.x + f.r, f.y);
        ctx.arc(f.x, f.y, f.r, 0, 6.2832);
      });
      ctx.fill();
    }

    function setStatus(next) {
      if (next === mode) return;
      mode = next;
      if (!statusEl) return;
      statusEl.textContent = pick(mode === 'storm' ? STORM : mode === 'flurry' ? FLURRY : STILL);
    }

    // Lift the snow: wake resting flakes and add turbulence.
    function stir(amount) {
      agit = Math.min(1, agit + amount);
      const power = Math.max(agit, 0.3);
      const chance = Math.min(1, amount * 4);
      flakes.forEach((f) => {
        if (f.rest) {
          if (Math.random() < chance) {
            f.rest = false;
            f.vx = (Math.random() - 0.5) * 50 * power;
            f.vy = -(10 + Math.random() * 45) * power;
          }
        } else {
          f.vx += (Math.random() - 0.5) * amount * 150;
          f.vy += (Math.random() - 0.5) * amount * 150;
        }
      });
    }

    function applyTransform() {
      piece.style.setProperty('--ik-dx', off.x.toFixed(2));
      piece.style.setProperty('--ik-dy', off.y.toFixed(2));
      piece.style.setProperty('--ik-rot', (off.x * 0.12).toFixed(2));
    }

    function frame(now) {
      raf = 0;
      const dt = clamp((now - last) / 1000, 0, 0.05);
      last = now;
      time += dt;

      if (shakeT > 0) {
        shakeT -= dt;
        const fade = Math.max(0, shakeT / 0.9);
        off.x = Math.sin(time * 42) * 14 * fade;
        off.y = Math.cos(time * 33) * 7 * fade;
        stir(dt * 2.4);
      } else if (!drag) {
        off.x -= off.x * Math.min(1, dt * 9);
        off.y -= off.y * Math.min(1, dt * 9);
        if (Math.abs(off.x) + Math.abs(off.y) < 0.05) { off.x = 0; off.y = 0; }
      }

      agit *= Math.exp(-dt / 2.6);
      if (agit < 0.015) agit = 0;

      let moving = 0;
      const k = Math.min(1, dt * (1.2 + agit * 1.5));
      flakes.forEach((f) => {
        if (f.rest) return;
        moving += 1;
        const tx = Math.sin(time * 1.3 + f.ph) * agit * 14;
        const ty = f.fall + Math.cos(time * 1.05 + f.ph * 1.7) * agit * 12 - agit * 10;
        f.vx += (tx - f.vx) * k;
        f.vy += (ty - f.vy) * k;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        const dx = f.x - 50;
        const dy = f.y - 50;
        const d = Math.hypot(dx, dy);
        const lim = 47.2 - f.r;
        if (d > lim) {
          const nx = dx / d;
          const ny = dy / d;
          f.x = 50 + nx * lim;
          f.y = 50 + ny * lim;
          const out = f.vx * nx + f.vy * ny;
          if (out > 0) { f.vx -= nx * out * 1.3; f.vy -= ny * out * 1.3; }
        }
        const gy = restHeight(f);
        if (f.y >= gy) { f.y = gy; f.rest = true; f.vx = 0; f.vy = 0; }
      });

      applyTransform();
      draw();
      setStatus(moving === 0 && agit === 0 ? 'still' : agit > 0.45 ? 'storm' : 'flurry');

      const wobbling = Math.abs(off.x) + Math.abs(off.y) > 0.05;
      if (moving > 0 || agit > 0 || shakeT > 0 || drag || wobbling) raf = requestAnimationFrame(frame);
    }

    function kick() {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }

    function settle() {
      window.clearTimeout(calmTimer);
      agit = 0;
      shakeT = 0;
      off.x = 0;
      off.y = 0;
      flakes.forEach((f) => {
        f.rest = true;
        f.vx = 0;
        f.vy = 0;
        f.y = restHeight(f);
      });
      applyTransform();
      draw();
      setStatus('still');
    }

    function countShake() {
      shakes += 1;
      if (countEl) countEl.textContent = String(shakes);
      try { localStorage.setItem(KEY, String(shakes)); } catch (err) { /* private mode */ }
    }

    function shake() {
      countShake();
      if (reduced.matches) {
        // No motion: scatter the snow in mid-air, then let it lie again.
        window.clearTimeout(calmTimer);
        flakes.forEach((f) => {
          const a = Math.random() * 6.283;
          const rad = Math.sqrt(Math.random()) * 38;
          f.rest = false;
          f.x = 50 + Math.cos(a) * rad;
          f.y = Math.min(50 + Math.sin(a) * rad, groundY(f.x) - 2);
          f.vx = 0;
          f.vy = 0;
        });
        draw();
        setStatus('flurry');
        calmTimer = window.setTimeout(settle, 2200);
        return;
      }
      shakeT = 0.9;
      stir(0.5);
      kick();
    }

    sphere.addEventListener('pointerdown', (e) => {
      drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY, lt: performance.now(), moved: false };
      try { sphere.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    });
    sphere.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const now = performance.now();
      const speed = Math.hypot(e.clientX - drag.lx, e.clientY - drag.ly) / Math.max(1, now - drag.lt);
      drag.lx = e.clientX;
      drag.ly = e.clientY;
      drag.lt = now;
      if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) drag.moved = true;
      if (!drag.moved || reduced.matches) return;
      off.x = clamp((e.clientX - drag.sx) * 0.5, -50, 50);
      off.y = clamp((e.clientY - drag.sy) * 0.5, -30, 30);
      stir(Math.min(0.5, speed * 0.18));
      kick();
    });
    const endDrag = () => {
      if (!drag) return;
      if (drag.moved) {
        justDragged = true;
        window.setTimeout(() => { justDragged = false; }, 0);
        if (agit > 0.4) countShake();
        if (reduced.matches) shake();
      }
      drag = null;
      kick();
    };
    sphere.addEventListener('pointerup', endDrag);
    sphere.addEventListener('pointercancel', endDrag);
    sphere.addEventListener('click', () => {
      if (justDragged) return;
      shake();
    });

    if (shakeBtn) shakeBtn.addEventListener('click', shake);
    if (settleBtn) settleBtn.addEventListener('click', settle);

    if (typeof ResizeObserver === 'function') new ResizeObserver(sizeCanvas).observe(canvas);
    else window.addEventListener('resize', sizeCanvas);
    sizeCanvas();
  });
})();
