(() => {
  'use strict';
  const KEY = 'ik:pixel-art-editor';
  const PALETTE = ['#1b1230', '#f1e9ff', '#e03a4e', '#ff8a3d', '#ffcf3f', '#5fcf4a', '#1fa3a3', '#3b6fe0',
    '#8a4fd6', '#ff7fb5', '#8a5a2f', '#7d7a93'];
  // A small original sprite: a smiling mushroom-ish ghost. 0 empty, letters index PALETTE.
  const SAMPLE = [
    '................',
    '.....222222.....',
    '...2222222222...',
    '..222.2222.222..',
    '.2222.2222.2222.',
    '.22222222222222.',
    '.22222222222222.',
    '..222222222222..',
    '....11111111....',
    '....11011011....',
    '....11011011....',
    '....11111111....',
    '....11.11.11....',
    '....11.11.11....',
    '....11.11.11....',
    '................'
  ];

  document.querySelectorAll('.ik-pixel-art-editor').forEach((root) => {
    const N = parseInt(root.dataset.ikSize, 10) || 16;
    const canvas = root.querySelector('[data-ik-canvas]');
    canvas.width = N;
    canvas.height = N;
    const ctx = canvas.getContext('2d');
    const previews = [...root.querySelectorAll('[data-ik-preview]')];
    const status = root.querySelector('[data-ik-status]');
    const cursor = root.querySelector('[data-ik-cursor]');
    const palEl = root.querySelector('[data-ik-palette]');
    const toolBtns = root.querySelectorAll('[data-ik-tool]');
    const mirrorBtn = root.querySelector('[data-ik-mirror]');
    let grid = new Array(N * N).fill(-1);
    let tool = 'pencil';
    let colour = 4;
    let mirror = false;
    let down = false;
    let cx = 0;
    let cy = 0;

    // Sample uses 0 = eyes (dark), 1 = body (purple), 2 = cap (yellow).
    const loadSample = () => {
      grid = new Array(N * N).fill(-1);
      SAMPLE.forEach((row, y) => [...row].forEach((ch, x) => {
        if (ch === '.' || y >= N || x >= N) return;
        grid[y * N + x] = ch === '0' ? 0 : ch === '1' ? 1 : 4;
      }));
    };

    try {
      const raw = localStorage.getItem(KEY);
      const arr = raw && JSON.parse(raw);
      if (Array.isArray(arr) && arr.length === N * N) grid = arr.map((v) => (Number.isInteger(v) && v >= -1 && v < PALETTE.length ? v : -1));
      else loadSample();
    } catch (err) { loadSample(); }

    const say = (t) => { status.textContent = t; };
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(grid)); } catch (err) { /* ignore */ } };
    const draw = () => {
      ctx.clearRect(0, 0, N, N);
      grid.forEach((v, i) => {
        if (v < 0) return;
        ctx.fillStyle = PALETTE[v];
        ctx.fillRect(i % N, Math.floor(i / N), 1, 1);
      });
      previews.forEach((p) => {
        const c = p.getContext('2d');
        c.clearRect(0, 0, N, N);
        c.drawImage(canvas, 0, 0);
      });
    };

    PALETTE.forEach((c, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ik-pixel-art-editor__swatch';
      b.style.background = c;
      b.setAttribute('aria-label', 'Colour ' + (i + 1));
      b.addEventListener('click', () => { colour = i; if (tool === 'eraser' || tool === 'pick') setTool('pencil'); markPal(); say('Colour ' + (i + 1) + ' picked.'); });
      palEl.appendChild(b);
    });
    const markPal = () => palEl.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === colour)));
    function setTool(t) { tool = t; toolBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ikTool === t))); }
    toolBtns.forEach((b) => b.addEventListener('click', () => { setTool(b.dataset.ikTool); say(b.textContent + ' ready.'); }));
    mirrorBtn.addEventListener('click', () => {
      mirror = !mirror;
      mirrorBtn.setAttribute('aria-pressed', String(mirror));
      say(mirror ? 'Mirror on: paint both halves.' : 'Mirror off.');
    });

    const put = (x, y, v) => {
      if (x < 0 || y < 0 || x >= N || y >= N) return;
      grid[y * N + x] = v;
    };
    const flood = (x, y, v) => {
      const target = grid[y * N + x];
      if (target === v) return;
      const stack = [[x, y]];
      while (stack.length) {
        const [px, py] = stack.pop();
        if (px < 0 || py < 0 || px >= N || py >= N || grid[py * N + px] !== target) continue;
        grid[py * N + px] = v;
        stack.push([px + 1, py], [px - 1, py], [px, py + 1], [px, py - 1]);
      }
    };
    const apply = (x, y) => {
      if (tool === 'pick') {
        const v = grid[y * N + x];
        if (v >= 0) { colour = v; markPal(); setTool('pencil'); say('Picked a colour up.'); }
        return;
      }
      const v = tool === 'eraser' ? -1 : colour;
      if (tool === 'fill') { flood(x, y, v); if (mirror) flood(N - 1 - x, y, v); } else { put(x, y, v); if (mirror) put(N - 1 - x, y, v); }
      draw();
      save();
    };
    const cell = (e) => {
      const r = canvas.getBoundingClientRect();
      return [Math.min(N - 1, Math.max(0, Math.floor((e.clientX - r.left) / r.width * N))), Math.min(N - 1, Math.max(0, Math.floor((e.clientY - r.top) / r.height * N)))];
    };
    canvas.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      canvas.setPointerCapture(e.pointerId);
      down = true;
      const [x, y] = cell(e);
      apply(x, y);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!down || tool === 'fill' || tool === 'pick') return;
      const [x, y] = cell(e);
      apply(x, y);
    });
    const up = () => { down = false; };
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);

    const place = () => {
      cursor.style.left = (cx / N * 100) + '%';
      cursor.style.top = (cy / N * 100) + '%';
    };
    canvas.addEventListener('focus', () => { cursor.hidden = false; place(); });
    canvas.addEventListener('blur', () => { cursor.hidden = true; });
    canvas.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); apply(cx, cy); return; }
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!d) return;
      e.preventDefault();
      cx = Math.min(N - 1, Math.max(0, cx + d[0]));
      cy = Math.min(N - 1, Math.max(0, cy + d[1]));
      place();
    });

    root.querySelector('[data-ik-clear]').addEventListener('click', () => { grid.fill(-1); draw(); save(); say('Sprite wiped.'); });
    root.querySelector('[data-ik-sample]').addEventListener('click', () => { loadSample(); draw(); save(); say('Sample loaded.'); });

    markPal();
    draw();
  });
})();
