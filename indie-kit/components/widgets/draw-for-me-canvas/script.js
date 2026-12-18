(() => {
  'use strict';
  const COLORS = ['#2c2a4a', '#e5533d', '#f59e3d', '#f7d84a', '#4aa86b', '#3d8fe0', '#8a5bd6', '#f08ab8', '#8b5a3c', '#9a9a9a', '#ffffff', '#6fd3c9'];
  const PROMPTS = ['a snail wearing a tiny hat', 'the moon eating noodles', 'your favourite kind of cloud', 'a frog with a briefcase', 'a house for a very small ghost', 'a cat riding a slow train'];
  const MAX_UNDO = 20;

  const hexToRgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

  document.querySelectorAll('.ik-draw-for-me-canvas').forEach((root) => {
    const P = 'ik-draw-for-me-canvas__';
    const q = (s) => root.querySelector(s);
    const cv = q('[data-ik-canvas]');
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    const say = q('[data-ik-say]');
    const fridge = q('[data-ik-fridge]');
    let tool = 'brush';
    let color = COLORS[0];
    let size = 8;
    let down = false;
    let last = null;
    let undo = [];
    let promptAt = 0;
    const kb = { x: cv.width / 2, y: cv.height / 2, pen: false };

    const blank = () => { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cv.width, cv.height); };
    const snap = () => {
      undo.push(ctx.getImageData(0, 0, cv.width, cv.height));
      if (undo.length > MAX_UNDO) undo.shift();
    };
    const pos = (e) => {
      const r = cv.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * cv.width, y: ((e.clientY - r.top) / r.height) * cv.height };
    };
    const stroke = (a, b) => {
      ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
      ctx.fillStyle = ctx.strokeStyle;
      ctx.lineWidth = size;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      if (a.x === b.x && a.y === b.y) { ctx.beginPath(); ctx.arc(a.x, a.y, size / 2, 0, Math.PI * 2); ctx.fill(); }
    };
    const flood = (sx, sy) => {
      const w = cv.width;
      const h = cv.height;
      const img = ctx.getImageData(0, 0, w, h);
      const d = img.data;
      const x0 = Math.max(0, Math.min(w - 1, Math.floor(sx)));
      const y0 = Math.max(0, Math.min(h - 1, Math.floor(sy)));
      const at = (x, y) => (y * w + x) * 4;
      const s = at(x0, y0);
      const target = [d[s], d[s + 1], d[s + 2]];
      const fill = hexToRgb(color);
      if (Math.abs(target[0] - fill[0]) + Math.abs(target[1] - fill[1]) + Math.abs(target[2] - fill[2]) < 6) return;
      const near = (i) => Math.abs(d[i] - target[0]) + Math.abs(d[i + 1] - target[1]) + Math.abs(d[i + 2] - target[2]) < 90;
      const seen = new Uint8Array(w * h);
      const stack = [[x0, y0]];
      while (stack.length) {
        const [x, y] = stack.pop();
        if (x < 0 || y < 0 || x >= w || y >= h || seen[y * w + x]) continue;
        const i = at(x, y);
        if (!near(i)) continue;
        seen[y * w + x] = 1;
        d[i] = fill[0]; d[i + 1] = fill[1]; d[i + 2] = fill[2]; d[i + 3] = 255;
        stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
      }
      ctx.putImageData(img, 0, 0);
    };

    cv.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const p = pos(e);
      snap();
      if (tool === 'fill') { flood(p.x, p.y); return; }
      down = true;
      last = p;
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      stroke(p, p);
    });
    cv.addEventListener('pointermove', (e) => {
      if (!down) return;
      const p = pos(e);
      stroke(last, p);
      last = p;
    });
    const up = () => { down = false; last = null; };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);

    // Keyboard drawing: Enter lifts or lowers the pen, arrows move, F fills.
    cv.addEventListener('keydown', (e) => {
      const step = e.shiftKey ? 24 : 8;
      const dirs = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
      if (e.key === 'Enter') {
        e.preventDefault();
        kb.pen = !kb.pen;
        if (kb.pen) { snap(); stroke({ x: kb.x, y: kb.y }, { x: kb.x, y: kb.y }); }
        say.textContent = kb.pen ? 'Pen down. Arrows draw.' : 'Pen up.';
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        snap();
        flood(kb.x, kb.y);
      } else if (dirs[e.key]) {
        e.preventDefault();
        const n = { x: Math.max(0, Math.min(cv.width, kb.x + dirs[e.key][0])), y: Math.max(0, Math.min(cv.height, kb.y + dirs[e.key][1])) };
        if (kb.pen) stroke({ x: kb.x, y: kb.y }, n);
        kb.x = n.x; kb.y = n.y;
      }
    });

    root.querySelectorAll('[data-ik-tool]').forEach((b) => b.addEventListener('click', () => {
      tool = b.dataset.ikTool;
      root.querySelectorAll('[data-ik-tool]').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      say.textContent = tool === 'fill' ? 'Click inside a shape to fill it.' : tool === 'eraser' ? 'Rubbing out...' : 'Brush ready.';
    }));
    const sizeIn = q('[data-ik-size]');
    sizeIn.addEventListener('input', () => { size = Number(sizeIn.value); q('[data-ik-sizeout]').textContent = String(size); });

    const sw = q('[data-ik-swatches]');
    COLORS.forEach((c, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = P + 'swatch';
      b.style.setProperty('--ik-sw', c);
      b.setAttribute('aria-label', 'Colour ' + (i + 1) + ' of ' + COLORS.length + ': ' + c);
      b.setAttribute('aria-pressed', String(i === 0));
      b.addEventListener('click', () => {
        color = c;
        if (tool === 'eraser') {
          tool = 'brush';
          root.querySelectorAll('[data-ik-tool]').forEach((o) => o.setAttribute('aria-pressed', String(o.dataset.ikTool === 'brush')));
        }
        sw.querySelectorAll('button').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      });
      sw.appendChild(b);
    });

    q('[data-ik-undo]').addEventListener('click', () => {
      const s = undo.pop();
      if (s) { ctx.putImageData(s, 0, 0); say.textContent = 'Undone. ' + undo.length + ' step' + (undo.length === 1 ? '' : 's') + ' left to undo.'; } else say.textContent = 'Nothing to undo.';
    });
    q('[data-ik-clear]').addEventListener('click', () => { snap(); blank(); say.textContent = 'Fresh page!'; });
    q('[data-ik-download]').addEventListener('click', () => {
      const a = document.createElement('a');
      a.href = cv.toDataURL('image/png');
      a.download = 'my-drawing.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      say.textContent = 'Saved as my-drawing.png.';
    });
    q('[data-ik-submit]').addEventListener('click', () => {
      const li = document.createElement('li');
      li.className = P + 'pin';
      li.style.setProperty('--ik-tilt', ((fridge.children.length % 3) * 3 - 3) + 'deg');
      const im = document.createElement('img');
      im.src = cv.toDataURL('image/png');
      im.alt = 'Your drawing for: ' + q('[data-ik-prompt]').textContent;
      li.appendChild(im);
      fridge.prepend(li);
      while (fridge.children.length > 5) fridge.lastElementChild.remove();
      say.textContent = 'Sent! (This demo keeps it on this page only; a real site would post it to a server.)';
    });
    q('[data-ik-newprompt]').addEventListener('click', () => {
      promptAt = (promptAt + 1) % PROMPTS.length;
      q('[data-ik-prompt]').textContent = PROMPTS[promptAt];
    });
    blank();
  });
})();
