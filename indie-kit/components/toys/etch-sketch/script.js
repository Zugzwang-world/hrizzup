(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-etch-sketch').forEach((root) => {
    const cv = root.querySelector('.ik-etch-sketch__canvas');
    const ctx = cv.getContext('2d');
    const stylus = root.querySelector('.ik-etch-sketch__stylus');
    const knobs = [...root.querySelectorAll('.ik-etch-sketch__knob')];
    const shake = root.querySelector('.ik-etch-sketch__shake');
    const W = cv.width; const H = cv.height;
    const lineColor = () => getComputedStyle(root).getPropertyValue('--ik-line').trim() || '#26262c';
    const rate = () => parseFloat(getComputedStyle(root).getPropertyValue('--ik-turn-rate')) || 1;
    let px = 30; let py = H - 30;
    const turn = { x: 0, y: 0 };

    const place = () => {
      stylus.style.setProperty('--ik-x', (px / W * 100) + '%');
      stylus.style.setProperty('--ik-y', (py / H * 100) + '%');
      knobs.forEach((k) => k.setAttribute('aria-valuenow', String(Math.round((k.dataset.axis === 'x' ? px / W : py / H) * 100))));
    };
    const setup = () => { ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = lineColor(); };
    const move = (dx, dy) => {
      const nx = Math.max(2, Math.min(W - 2, px + dx)); const ny = Math.max(2, Math.min(H - 2, py + dy));
      setup(); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); ctx.stroke();
      px = nx; py = ny; place();
    };
    const spin = (k, deg) => {
      turn[k.dataset.axis] += deg;
      k.style.setProperty('--ik-turn', turn[k.dataset.axis] + 'deg');
    };

    // a doodle somebody left behind, drawn straight onto the screen
    const preset = () => {
      setup(); ctx.beginPath(); ctx.moveTo(30, H - 30);
      [[30, H - 130], [120, H - 130], [120, H - 200], [60, H - 200], [60, H - 130]].forEach((p) => ctx.lineTo(p[0], p[1]));
      ctx.moveTo(60, H - 200); ctx.lineTo(95, H - 250); ctx.lineTo(120, H - 200);
      ctx.moveTo(30, H - 30);
      ctx.stroke();
      ctx.beginPath(); ctx.moveTo(30, H - 30);
      for (let x = 30; x <= 410; x += 4) ctx.lineTo(x, H - 30 - Math.abs(Math.sin(x / 38)) * 26);
      ctx.moveTo(300, 60);
      for (let a = 0; a <= 6.4; a += 0.2) ctx.lineTo(300 + Math.cos(a) * 34, 80 + Math.sin(a) * 34);
      ctx.stroke();
      px = 410; py = H - 30 - Math.abs(Math.sin(410 / 38)) * 26; place();
    };

    knobs.forEach((k) => {
      let center = null; let prev = 0; let dragging = false;
      const ang = (e) => Math.atan2(e.clientY - center.y, e.clientX - center.x);
      k.addEventListener('pointerdown', (e) => {
        const r = k.getBoundingClientRect(); center = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        prev = ang(e); dragging = true; k.setPointerCapture(e.pointerId); e.preventDefault();
      });
      k.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const a = ang(e); let d = a - prev;
        if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
        prev = a; spin(k, d * 57.3);
        const n = Math.round(d * 70 * rate());
        const step = n === 0 ? 0 : (n > 0 ? 1 : -1);
        for (let i = 0; i < Math.abs(n); i += 1) { if (k.dataset.axis === 'x') move(step, 0); else move(0, step); }
      });
      const end = () => { dragging = false; };
      k.addEventListener('pointerup', end); k.addEventListener('pointercancel', end);
      k.addEventListener('keydown', (e) => {
        const horiz = k.dataset.axis === 'x';
        let n = 0;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = 3;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = -3;
        else return;
        e.preventDefault(); spin(k, n * 4);
        if (horiz) move(n, 0); else move(0, n);
      });
    });
    cv.addEventListener('keydown', (e) => {
      const m = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }[e.key];
      if (!m) return;
      e.preventDefault(); move(m[0], m[1]); spin(knobs[0], m[0] * 4); spin(knobs[1], m[1] * 4);
    });

    shake.addEventListener('click', () => {
      const clear = () => { ctx.clearRect(0, 0, W, H); px = 30; py = H - 30; place(); root.classList.remove('is-shaking'); };
      if (reduce.matches) { clear(); return; }
      root.classList.add('is-shaking'); setTimeout(clear, 600);
    });
    preset();
  });
})();
