(() => {
  'use strict';
  const COLOURS = ['#111111', '#6b6a66', '#a41d1d', '#e8571f', '#f2c21b', '#2f8f3a', '#0b8a8a', '#1a3fb0',
    '#6b2fa5', '#b8338a', '#8a5a2f', '#ffffff', '#c9c9c9', '#ff8fa3', '#9be37d', '#7fc4ff'];
  const MAX_UNDO = 20;

  document.querySelectorAll('.ik-drawing-pad').forEach((root) => {
    const canvas = root.querySelector('[data-ik-canvas]');
    const ctx = canvas.getContext('2d');
    const palette = root.querySelector('[data-ik-palette]');
    const status = root.querySelector('[data-ik-status]');
    const cursor = root.querySelector('[data-ik-cursor]');
    const sizeInput = root.querySelector('[data-ik-size]');
    const tools = root.querySelectorAll('[data-ik-tool]');
    const W = canvas.width;
    const H = canvas.height;
    let tool = 'pen';
    let colour = COLOURS[0];
    let drawing = false;
    let last = null;
    let kx = W / 2;
    let ky = H / 2;
    let keyDown = false;
    const undo = [];

    const fillPaper = () => { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); };
    fillPaper();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // A starter doodle so the sheet never opens blank; Clear wipes it (and Undo brings it back).
    const doodle = () => {
      const line = (c, w, pts) => {
        ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath();
        pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.stroke();
      };
      ctx.fillStyle = '#f2c21b';
      ctx.beginPath(); ctx.arc(540, 78, 34, 0, Math.PI * 2); ctx.fill();
      for (let a = 0; a < 12; a += 1) {
        const t = (a / 12) * Math.PI * 2;
        line('#f2c21b', 4, [[540 + Math.cos(t) * 44, 78 + Math.sin(t) * 44], [540 + Math.cos(t) * 60, 78 + Math.sin(t) * 60]]);
      }
      line('#2f8f3a', 6, [[0, 330], [90, 318], [200, 334], [330, 322], [470, 336], [640, 324]]);
      line('#8a5a2f', 4, [[120, 320], [120, 220], [250, 220], [250, 322]]);
      line('#a41d1d', 5, [[104, 226], [185, 160], [266, 226], [104, 226]]);
      line('#111111', 3, [[168, 322], [168, 270], [200, 270], [200, 322]]);
      line('#1a3fb0', 3, [[214, 240], [238, 240], [238, 262], [214, 262], [214, 240]]);
      line('#b8338a', 3, [[380, 300], [380, 260]]);
      ctx.fillStyle = '#ff8fa3';
      [[380, 250], [392, 258], [368, 258], [386, 244], [374, 244]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = '#111111';
      ctx.font = 'bold 30px "Comic Sans MS", "Comic Neue", cursive';
      ctx.fillText('my house!! (not to scale)', 42, 92);
      line('#111111', 3, [[60, 108], [380, 112]]);
    };
    doodle();

    const snapshot = () => {
      undo.push(ctx.getImageData(0, 0, W, H));
      if (undo.length > MAX_UNDO) undo.shift();
    };
    const say = (t) => { status.textContent = t; };
    const size = () => parseInt(sizeInput.value, 10) || 4;

    COLOURS.forEach((c, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ik-drawing-pad__swatch';
      b.style.background = c;
      b.setAttribute('aria-label', 'Colour ' + (i + 1));
      b.setAttribute('aria-pressed', String(i === 0));
      b.addEventListener('click', () => {
        colour = c;
        palette.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        if (tool === 'eraser') setTool('pen');
        say('Colour ' + (i + 1) + ' of 16 picked.');
      });
      palette.appendChild(b);
    });

    function setTool(t) {
      tool = t;
      tools.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ikTool === t)));
    }
    tools.forEach((b) => b.addEventListener('click', () => { setTool(b.dataset.ikTool); say(b.title + ' selected.'); }));

    const stamp = (x, y, px, py) => {
      const s = size();
      if (tool === 'spray') {
        ctx.fillStyle = colour;
        for (let i = 0; i < 14; i += 1) {
          const a = Math.random() * Math.PI * 2;
          const r = Math.random() * s * 2.2;
          ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), 1.6, 1.6);
        }
        return;
      }
      ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : colour;
      ctx.lineWidth = tool === 'brush' ? s * 2 : tool === 'eraser' ? s * 2.5 : Math.max(1, s / 2);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(x + 0.01, y + 0.01);
      ctx.stroke();
    };

    const toCanvas = (e) => {
      const r = canvas.getBoundingClientRect();
      return [(e.clientX - r.left) * (W / r.width), (e.clientY - r.top) * (H / r.height)];
    };

    canvas.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      canvas.setPointerCapture(e.pointerId);
      snapshot();
      drawing = true;
      last = toCanvas(e);
      stamp(last[0], last[1], last[0], last[1]);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      const p = toCanvas(e);
      stamp(p[0], p[1], last[0], last[1]);
      last = p;
    });
    const stop = () => { drawing = false; };
    canvas.addEventListener('pointerup', stop);
    canvas.addEventListener('pointercancel', stop);

    // Keyboard drawing: Enter toggles pen down, arrows move.
    const placeCursor = () => {
      cursor.style.left = (kx / W * 100) + '%';
      cursor.style.top = (ky / H * 100) + '%';
      cursor.classList.toggle('is-down', keyDown);
    };
    canvas.addEventListener('focus', () => { cursor.hidden = false; placeCursor(); });
    canvas.addEventListener('blur', () => { cursor.hidden = true; keyDown = false; });
    canvas.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        keyDown = !keyDown;
        if (keyDown) { snapshot(); stamp(kx, ky, kx, ky); }
        say(keyDown ? 'Pen down. Arrow keys draw.' : 'Pen up.');
        placeCursor();
        return;
      }
      const step = e.shiftKey ? 24 : 6;
      const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
      if (!d) return;
      e.preventDefault();
      const nx = Math.min(W, Math.max(0, kx + d[0]));
      const ny = Math.min(H, Math.max(0, ky + d[1]));
      if (keyDown) stamp(nx, ny, kx, ky);
      kx = nx;
      ky = ny;
      placeCursor();
    });

    root.querySelector('[data-ik-undo]').addEventListener('click', () => {
      const s = undo.pop();
      if (s) { ctx.putImageData(s, 0, 0); say('Undone. ' + undo.length + ' steps left.'); } else say('Nothing to undo.');
    });
    root.querySelector('[data-ik-clear]').addEventListener('click', () => {
      snapshot();
      fillPaper();
      say('Fresh sheet. (Undo brings it back.)');
    });
  });
})();
