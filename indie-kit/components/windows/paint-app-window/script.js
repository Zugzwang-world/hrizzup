(() => {
  'use strict';

  const COLOURS = [
    '#1a1208', '#6b6b6b', '#b9b9b9', '#ffffff',
    '#b3261e', '#e8742c', '#f2c230', '#8bc34a',
    '#2e8b4a', '#1fa3a3', '#2f6fd6', '#2a2a94',
    '#7b3fb5', '#e0589a', '#8a5a2b', '#f4c9a0'
  ];

  document.querySelectorAll('.ik-paint-app-window').forEach((root) => {
    const q = (s) => root.querySelector('.ik-paint-app-window__' + s);
    const cv = q('canvas');
    if (!cv || !cv.getContext) return;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    const W = cv.width;
    const H = cv.height;
    const palette = q('palette');
    const sizeIn = q('size');
    const sizeOut = q('size-out');
    const hint = q('hint');
    const posEl = q('pos');
    const cursor = q('cursor');
    const toolBtns = [...root.querySelectorAll('[data-ik-tool]')];
    const NAMES = { pencil: 'Pencil', brush: 'Brush', spray: 'Spray can', fill: 'Bucket fill', stamp: 'Star stamp', eraser: 'Eraser' };

    let tool = 'pencil';
    let colour = COLOURS[4];
    let size = 6;
    let drawing = false;
    let last = null;
    const undo = [];
    const swatches = [];

    const snapshot = () => {
      undo.push(ctx.getImageData(0, 0, W, H));
      if (undo.length > 12) undo.shift();
    };
    const paper = () => { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); };

    // A little starter scene so the page is never an empty white rectangle.
    const scene = () => {
      paper();
      const sky = ctx.createLinearGradient(0, 0, 0, H * 0.7);
      sky.addColorStop(0, '#8fd0f0');
      sky.addColorStop(1, '#fbe9c0');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H * 0.7);
      ctx.fillStyle = '#f2c230'; ctx.beginPath(); ctx.arc(W * 0.82, 70, 38, 0, 7); ctx.fill();
      ctx.fillStyle = '#6fb04a'; ctx.fillRect(0, H * 0.7, W, H * 0.3);
      ctx.fillStyle = '#4f8f36';
      for (let x = 0; x < W; x += 14) ctx.fillRect(x, H * 0.7, 3, 7);
      ctx.fillStyle = '#c9553a'; ctx.fillRect(110, 150, 140, 110);
      ctx.fillStyle = '#7a2e1c'; ctx.beginPath(); ctx.moveTo(95, 152); ctx.lineTo(180, 90); ctx.lineTo(265, 152); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff2c0'; ctx.fillRect(135, 180, 36, 34); ctx.fillRect(195, 180, 36, 34);
      ctx.fillStyle = '#3d2410'; ctx.fillRect(168, 222, 28, 38);
      ctx.fillStyle = '#ffffff';
      [[330, 70, 26], [356, 62, 32], [388, 72, 24]].forEach((c) => { ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, 7); ctx.fill(); });
      ctx.fillStyle = '#e0589a'; ctx.font = '700 22px "Comic Sans MS", cursive'; ctx.fillText('my house!!', 350, 290);
    };

    const pointAt = (e) => {
      const r = cv.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) };
    };
    const star = (x, y, r) => {
      ctx.beginPath();
      for (let i = 0; i < 10; i += 1) {
        const a = -Math.PI / 2 + i * Math.PI / 5;
        const rad = i % 2 ? r * 0.45 : r;
        ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rad, y + Math.sin(a) * rad);
      }
      ctx.closePath(); ctx.fill();
    };
    const stroke = (a, b) => {
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (tool === 'pencil') { ctx.strokeStyle = colour; ctx.lineWidth = Math.max(1, size / 3); }
      else if (tool === 'brush') { ctx.strokeStyle = colour; ctx.lineWidth = size * 1.6; }
      else if (tool === 'eraser') { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = size * 2.2; }
      if (tool === 'spray') {
        ctx.fillStyle = colour;
        const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 4) + 1;
        for (let i = 0; i < n; i += 1) {
          const t = i / n; const cx = a.x + (b.x - a.x) * t; const cy = a.y + (b.y - a.y) * t;
          for (let k = 0; k < 8; k += 1) {
            const ang = Math.random() * 6.283; const d = Math.sqrt(Math.random()) * size * 2;
            ctx.fillRect(cx + Math.cos(ang) * d, cy + Math.sin(ang) * d, 1.4, 1.4);
          }
        }
        return;
      }
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x + 0.01, b.y); ctx.stroke();
    };
    const hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
    const flood = (sx, sy) => {
      sx = Math.floor(sx); sy = Math.floor(sy);
      if (sx < 0 || sy < 0 || sx >= W || sy >= H) return;
      const img = ctx.getImageData(0, 0, W, H);
      const d = img.data;
      const at = (x, y) => (y * W + x) * 4;
      const i0 = at(sx, sy);
      const target = [d[i0], d[i0 + 1], d[i0 + 2]];
      const fill = hex(colour);
      if (Math.abs(target[0] - fill[0]) + Math.abs(target[1] - fill[1]) + Math.abs(target[2] - fill[2]) < 6) return;
      const near = (i) => Math.abs(d[i] - target[0]) + Math.abs(d[i + 1] - target[1]) + Math.abs(d[i + 2] - target[2]) < 70;
      const stack = [[sx, sy]];
      while (stack.length) {
        const [x, y] = stack.pop();
        let lx = x;
        while (lx >= 0 && near(at(lx, y))) lx -= 1;
        lx += 1;
        let up = false; let down = false;
        for (let cx = lx; cx < W && near(at(cx, y)); cx += 1) {
          const i = at(cx, y);
          d[i] = fill[0]; d[i + 1] = fill[1]; d[i + 2] = fill[2]; d[i + 3] = 255;
          if (y > 0) { const n = near(at(cx, y - 1)); if (n && !up) stack.push([cx, y - 1]); up = n; }
          if (y < H - 1) { const n = near(at(cx, y + 1)); if (n && !down) stack.push([cx, y + 1]); down = n; }
        }
      }
      ctx.putImageData(img, 0, 0);
    };

    const press = (p) => {
      snapshot();
      if (tool === 'fill') { flood(p.x, p.y); return; }
      if (tool === 'stamp') { ctx.fillStyle = colour; star(p.x, p.y, size * 2 + 8); return; }
      drawing = true; last = p; stroke(p, p);
    };
    const showPos = (p) => { posEl.textContent = Math.round(p.x) + ', ' + Math.round(p.y); };

    cv.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      cv.focus({ preventScroll: true });
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
      cursor.hidden = true;
      press(pointAt(e));
    });
    cv.addEventListener('pointermove', (e) => {
      const p = pointAt(e);
      showPos(p);
      if (drawing) { stroke(last, p); last = p; }
    });
    const stop = () => { drawing = false; last = null; };
    cv.addEventListener('pointerup', stop);
    cv.addEventListener('pointercancel', stop);

    // Keyboard drawing: arrows move the pen, Space dabs, Shift draws.
    const pen = { x: W / 2, y: H / 2 };
    const moveCursor = () => {
      cursor.hidden = false;
      cursor.style.setProperty('--ik-x', (pen.x / W) * 100);
      cursor.style.setProperty('--ik-y', (pen.y / H) * 100);
      showPos(pen);
    };
    cv.addEventListener('keydown', (e) => {
      const step = e.ctrlKey ? 30 : 8;
      const dir = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
      if (dir) {
        e.preventDefault();
        const from = { x: pen.x, y: pen.y };
        pen.x = Math.min(W, Math.max(0, pen.x + dir[0]));
        pen.y = Math.min(H, Math.max(0, pen.y + dir[1]));
        if (e.shiftKey && tool !== 'fill' && tool !== 'stamp') { if (!e.repeat) snapshot(); stroke(from, pen); }
        moveCursor();
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        press(pen);
        drawing = false;
        moveCursor();
      }
    });
    cv.addEventListener('blur', () => { cursor.hidden = true; });

    const setTool = (t) => {
      tool = t;
      toolBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ikTool === t)));
      hint.textContent = 'Tool: ' + NAMES[t];
      cv.style.cursor = t === 'fill' ? 'cell' : 'crosshair';
    };
    toolBtns.forEach((b) => b.addEventListener('click', () => setTool(b.dataset.ikTool)));

    COLOURS.forEach((c, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ik-paint-app-window__swatch';
      b.style.setProperty('--ik-swatch', c);
      b.setAttribute('aria-label', 'Colour ' + (i + 1) + ' of ' + COLOURS.length + ' ' + c);
      b.setAttribute('aria-pressed', String(c === colour));
      b.addEventListener('click', () => {
        colour = c;
        swatches.forEach((s) => s.setAttribute('aria-pressed', String(s === b)));
        if (tool === 'eraser') setTool('brush');
      });
      swatches.push(b);
      palette.appendChild(b);
    });

    sizeIn.addEventListener('input', () => { size = Number(sizeIn.value); sizeOut.textContent = String(size); });
    root.querySelector('[data-ik-act="undo"]').addEventListener('click', () => {
      const s = undo.pop();
      if (s) ctx.putImageData(s, 0, 0);
      hint.textContent = s ? 'Undid one step' : 'Nothing to undo';
    });
    root.querySelector('[data-ik-act="clear"]').addEventListener('click', () => {
      snapshot(); paper(); hint.textContent = 'Fresh sheet. Go wild.';
    });
    scene();
  });
})();
