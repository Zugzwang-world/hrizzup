(() => {
  'use strict';
  const KEY = 'ik:maze-walker';
  const SIZES = { small: [10, 7], medium: [16, 11], large: [24, 16] };
  const DIRS = { up: [0, -1, 'n', 's'], down: [0, 1, 's', 'n'], left: [-1, 0, 'w', 'e'], right: [1, 0, 'e', 'w'] };
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-maze-walker').forEach((root) => {
    const q = (c) => root.querySelector('.ik-maze-walker__' + c);
    const cv = q('canvas'); const ctx = cv.getContext('2d');
    const stepsEl = q('steps'); const timeEl = q('time'); const bestEl = q('best'); const winEl = q('win');
    const chips = [...root.querySelectorAll('.ik-maze-walker__chip')];
    const cs = getComputedStyle(root); const tok = (n) => cs.getPropertyValue(n).trim();
    let size = SIZES[root.dataset.ikSize] ? root.dataset.ikSize : 'medium';
    let cols = 0; let rows = 0; let cell = 0; let grid = []; let px = 0; let py = 0; let steps = 0; let start = 0; let timer = 0; let done = false;
    let trail = new Set(); let bests = {};
    try { bests = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (err) { bests = {}; }

    const fmt = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    const hud = () => {
      stepsEl.textContent = steps; bestEl.textContent = bests[size] ? fmt(bests[size]) : '--';
      timeEl.textContent = fmt(start ? Math.floor(((done ? done : Date.now()) - start) / 1000) : 0);
    };

    const generate = () => {
      [cols, rows] = SIZES[size]; cell = Math.floor(Math.min(640 / cols, 440 / rows));
      cv.width = cols * cell + 24; cv.height = rows * cell + 24;
      grid = Array.from({ length: rows }, () => Array.from({ length: cols }, () => ({ n: true, e: true, s: true, w: true, seen: false })));
      const stack = [[0, 0]]; grid[0][0].seen = true;
      while (stack.length) {
        const [x, y] = stack[stack.length - 1];
        const opts = Object.values(DIRS).filter((d) => {
          const nx = x + d[0]; const ny = y + d[1];
          return nx >= 0 && ny >= 0 && nx < cols && ny < rows && !grid[ny][nx].seen;
        });
        if (!opts.length) { stack.pop(); continue; }
        const d = opts[Math.floor(Math.random() * opts.length)];
        const nx = x + d[0]; const ny = y + d[1];
        grid[y][x][d[2]] = false; grid[ny][nx][d[3]] = false; grid[ny][nx].seen = true; stack.push([nx, ny]);
      }
    };

    const draw = () => {
      const m = 12;
      ctx.fillStyle = tok('--ik-lawn') || '#2f6b2f'; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.fillStyle = tok('--ik-path') || '#eadfae'; ctx.fillRect(m, m, cols * cell, rows * cell);
      ctx.fillStyle = tok('--ik-trail') || '#cdbf80';
      trail.forEach((k) => { const [x, y] = k.split(',').map(Number); ctx.fillRect(m + x * cell + cell * 0.3, m + y * cell + cell * 0.3, cell * 0.4, cell * 0.4); });
      const wall = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(m + x1 * cell, m + y1 * cell); ctx.lineTo(m + x2 * cell, m + y2 * cell); ctx.stroke(); };
      const walls = (w, color) => {
        ctx.lineWidth = w; ctx.strokeStyle = color; ctx.lineCap = 'round';
        for (let y = 0; y < rows; y += 1) for (let x = 0; x < cols; x += 1) {
          const c = grid[y][x];
          if (c.n) wall(x, y, x + 1, y); if (c.w) wall(x, y, x, y + 1);
          if (y === rows - 1 && c.s) wall(x, y + 1, x + 1, y + 1); if (x === cols - 1 && c.e) wall(x + 1, y, x + 1, y + 1);
        }
      };
      walls(Math.max(6, cell * 0.3), tok('--ik-hedge') || '#1d5a24');
      walls(Math.max(2, cell * 0.1), tok('--ik-hedge-light') || '#4a9a3e');
      // lettuce at the far corner
      const gx = m + (cols - 0.5) * cell; const gy = m + (rows - 0.5) * cell; const r = cell * 0.34;
      ctx.fillStyle = '#7fd05a'; ctx.beginPath(); ctx.arc(gx, gy, r, 0, 7); ctx.fill();
      ctx.strokeStyle = '#2d7a22'; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(gx, gy, r * 0.55, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(gx, gy, r * 0.2, 0, 7); ctx.stroke();
      // snail
      const sx = m + (px + 0.5) * cell; const sy = m + (py + 0.5) * cell; const s = cell * 0.36;
      ctx.fillStyle = '#e8c9a0'; ctx.fillRect(sx - s, sy + s * 0.2, s * 1.9, s * 0.6);
      ctx.beginPath(); ctx.arc(sx + s * 0.9, sy + s * 0.2, s * 0.35, 0, 7); ctx.fill();
      ctx.strokeStyle = '#8a6a40'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(sx + s * 1.0, sy); ctx.lineTo(sx + s * 1.2, sy - s * 0.6); ctx.stroke();
      ctx.fillStyle = tok('--ik-snail') || '#b5651d'; ctx.beginPath(); ctx.arc(sx - s * 0.1, sy, s * 0.85, 0, 7); ctx.fill();
      ctx.strokeStyle = '#6e3a0c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx - s * 0.1, sy, s * 0.5, 0.5, 5.2); ctx.stroke(); ctx.beginPath(); ctx.arc(sx - s * 0.1, sy, s * 0.2, 0, 7); ctx.stroke();
    };

    const stopTimer = () => { clearInterval(timer); timer = 0; };
    const fresh = (same) => {
      stopTimer(); if (!same) generate();
      px = 0; py = 0; steps = 0; start = 0; done = false; trail = new Set(['0,0']); winEl.hidden = true;
      draw(); hud();
    };
    const move = (name) => {
      if (done) return;
      const d = DIRS[name]; const c = grid[py][px];
      if (c[d[2]]) return;
      if (!start) { start = Date.now(); timer = setInterval(() => { if (!document.hidden) hud(); }, 500); }
      px += d[0]; py += d[1]; steps += 1; trail.add(px + ',' + py);
      if (px === cols - 1 && py === rows - 1) {
        done = Date.now(); stopTimer();
        const secs = Math.floor((done - start) / 1000);
        const isBest = !bests[size] || secs < bests[size];
        if (isBest) { bests[size] = secs; try { localStorage.setItem(KEY, JSON.stringify(bests)); } catch (err) { /* ignore */ } }
        winEl.textContent = 'Lettuce reached in ' + steps + ' steps and ' + fmt(secs) + '!' + (isBest ? ' A new record.' : '') + ' Sheila is delighted.';
        winEl.hidden = false;
      }
      draw(); hud();
    };

    root.querySelectorAll('.ik-maze-walker__dir').forEach((b) => b.addEventListener('click', () => move(b.dataset.dir)));
    chips.forEach((b) => b.addEventListener('click', () => {
      size = b.dataset.size; chips.forEach((o) => o.setAttribute('aria-pressed', String(o === b))); fresh(false);
    }));
    q('new').addEventListener('click', () => fresh(false));
    q('again').addEventListener('click', () => fresh(true));
    document.addEventListener('keydown', (e) => {
      const name = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' }[e.key];
      if (!name || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      if (t === document.body || root.contains(t)) { e.preventDefault(); move(name); }
    });
    let sw = null;
    cv.addEventListener('pointerdown', (e) => { sw = { x: e.clientX, y: e.clientY }; cv.focus(); });
    cv.addEventListener('pointerup', (e) => {
      if (!sw) return;
      const dx = e.clientX - sw.x; const dy = e.clientY - sw.y; sw = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
      move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) hud(); });
    chips.forEach((o) => o.setAttribute('aria-pressed', String(o.dataset.size === size)));
    fresh(false);
  });
})();
