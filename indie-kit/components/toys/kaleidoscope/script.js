(() => {
  'use strict';
  const PALS = { rainbow: [0, 360], ember: [0, 55], ocean: [165, 265] };
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-kaleidoscope').forEach((root) => {
    const cv = root.querySelector('.ik-kaleidoscope__canvas');
    const ctx = cv.getContext('2d');
    const W = cv.width; const C = W / 2;
    const segChips = [...root.querySelectorAll('[data-seg]')];
    const palChips = [...root.querySelectorAll('[data-pal]')];
    const autoBtn = root.querySelector('.ik-kaleidoscope__auto');
    const lineW = () => parseFloat(getComputedStyle(root).getPropertyValue('--ik-line-width')) || 3;

    let segs = parseInt(root.dataset.ikSegments, 10) || 8;
    let pal = 'rainbow'; let hue = 0; let last = null; let drawing = false; let auto = false; let raf = 0; let t = 0;
    let kx = 0; let ky = 0; // keyboard pen, offset from centre

    const color = () => {
      const [a, b] = PALS[pal]; hue += 1.6;
      const h = pal === 'rainbow' ? hue % 360 : a + ((Math.sin(hue / 28) + 1) / 2) * (b - a);
      return 'hsl(' + h + ',90%,62%)';
    };
    const seg = (p0, p1) => {
      const step = (Math.PI * 2) / segs;
      ctx.save(); ctx.translate(C, C);
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = color(); ctx.lineWidth = lineW(); ctx.lineCap = 'round';
      for (let k = 0; k < segs; k += 1) {
        ctx.save(); ctx.rotate(k * step);
        ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
        ctx.scale(1, -1);
        ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    };
    const toLocal = (e) => {
      const r = cv.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * W - C, y: ((e.clientY - r.top) / r.height) * W - C };
    };
    const within = (p) => Math.hypot(p.x, p.y) < C - 6;

    cv.addEventListener('pointerdown', (e) => { drawing = true; last = toLocal(e); cv.setPointerCapture(e.pointerId); cv.focus(); });
    cv.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      const p = toLocal(e);
      if (within(p) && last) seg(last, p);
      last = p;
    });
    const stop = () => { drawing = false; last = null; };
    cv.addEventListener('pointerup', stop); cv.addEventListener('pointercancel', stop);

    cv.addEventListener('keydown', (e) => {
      const m = { ArrowLeft: [-14, 0], ArrowRight: [14, 0], ArrowUp: [0, -14], ArrowDown: [0, 14] }[e.key];
      if (!m) return;
      e.preventDefault();
      const nx = kx + m[0]; const ny = ky + m[1];
      if (Math.hypot(nx, ny) < C - 8) { seg({ x: kx, y: ky }, { x: nx, y: ny }); kx = nx; ky = ny; }
    });

    const autoPoint = (s) => ({ x: Math.sin(s * 1.3) * 150 + Math.sin(s * 3.1) * 40, y: Math.cos(s * 0.9) * 140 + Math.cos(s * 2.3) * 50 });
    const tick = () => {
      if (!auto || document.hidden) { raf = 0; return; }
      for (let i = 0; i < 2; i += 1) { const a = autoPoint(t); t += 0.035; seg(a, autoPoint(t)); }
      raf = requestAnimationFrame(tick);
    };
    const setAuto = (v) => {
      auto = v; autoBtn.setAttribute('aria-pressed', String(v));
      if (v && !raf) raf = requestAnimationFrame(tick);
    };
    autoBtn.addEventListener('click', () => setAuto(!auto));
    document.addEventListener('visibilitychange', () => { if (!document.hidden && auto && !raf) raf = requestAnimationFrame(tick); });

    root.querySelector('.ik-kaleidoscope__clear').addEventListener('click', () => {
      ctx.clearRect(0, 0, W, W); kx = 0; ky = 0;
    });
    segChips.forEach((b) => b.addEventListener('click', () => {
      segs = parseInt(b.dataset.seg, 10);
      segChips.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    }));
    palChips.forEach((b) => b.addEventListener('click', () => {
      pal = b.dataset.pal;
      palChips.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    }));

    // pre-painted starter pattern, drawn all at once (no motion needed)
    for (let i = 0; i < (reduce.matches ? 260 : 340); i += 1) { const a = autoPoint(t); t += 0.035; seg(a, autoPoint(t)); }
  });
})();
