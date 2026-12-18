(() => {
  'use strict';
  const KEY = 'ik:minesweeper-lite';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-minesweeper-lite').forEach((root) => {
    const gridEl = root.querySelector('.ik-minesweeper-lite__grid');
    const minesEl = root.querySelector('.ik-minesweeper-lite__mines');
    const timeEl = root.querySelector('.ik-minesweeper-lite__time');
    const face = root.querySelector('.ik-minesweeper-lite__face');
    const flagBtn = root.querySelector('.ik-minesweeper-lite__flagmode');
    const msg = root.querySelector('.ik-minesweeper-lite__msg');
    const cols = Math.max(5, Math.min(16, parseInt(root.dataset.ikCols, 10) || 9));
    const rows = Math.max(5, Math.min(16, parseInt(root.dataset.ikRows, 10) || 9));
    const mineCount = Math.max(1, Math.min(cols * rows - 9, parseInt(root.dataset.ikMines, 10) || 10));
    root.style.setProperty('--ik-cols', String(cols));
    let cells = [];
    let state;
    let timer = 0;
    let secs = 0;
    let flagMode = false;
    let best = 0;
    let focusIdx = 0;
    try { best = parseInt(localStorage.getItem(KEY), 10) || 0; } catch (err) { best = 0; }
    const p3 = (n) => String(Math.max(0, Math.min(999, n))).padStart(3, '0');
    const nbrs = (i) => {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const out = [];
      for (let dr = -1; dr <= 1; dr += 1) for (let dc = -1; dc <= 1; dc += 1) {
        if (!dr && !dc) continue;
        const rr = r + dr;
        const cc = c + dc;
        if (rr >= 0 && rr < rows && cc >= 0 && cc < cols) out.push(rr * cols + cc);
      }
      return out;
    };
    const label = (i) => {
      const s = state.cells[i];
      const pos = `Row ${Math.floor(i / cols) + 1} column ${(i % cols) + 1}`;
      if (s.open) return `${pos}, ${s.mine ? 'mine' : s.n ? `${s.n} nearby` : 'clear'}`;
      return `${pos}, ${s.flag ? 'flagged' : 'hidden'}`;
    };
    const paint = (i) => {
      const s = state.cells[i];
      const el = cells[i];
      el.className = 'ik-minesweeper-lite__cell';
      el.textContent = '';
      delete el.dataset.n;
      if (s.open) {
        el.classList.add('is-open');
        if (s.mine) { el.classList.add('is-mine'); if (s.boom) el.classList.add('is-boom'); } else if (s.n) { el.textContent = String(s.n); el.dataset.n = String(s.n); }
      } else if (s.flag) el.classList.add('is-flag');
      if (s.wrong) el.classList.add('is-wrong');
      el.setAttribute('aria-label', label(i));
    };
    const flagsUsed = () => state.cells.filter((c) => c.flag).length;
    const showMines = () => { minesEl.textContent = p3(mineCount - flagsUsed()); };
    const stopClock = () => { clearInterval(timer); timer = 0; };

    const newGame = () => {
      stopClock();
      secs = 0;
      timeEl.textContent = '000';
      state = { cells: Array.from({ length: rows * cols }, () => ({ mine: false, open: false, flag: false, n: 0 })), placed: false, over: false, opened: 0 };
      cells.forEach((c, i) => paint(i));
      face.textContent = ':)';
      msg.textContent = 'Click to dig. Right-click, long-press or F to flag.';
      showMines();
    };
    const place = (safe) => {
      const banned = new Set([safe, ...nbrs(safe)]);
      let n = 0;
      while (n < mineCount) {
        const i = Math.floor(Math.random() * rows * cols);
        if (banned.has(i) || state.cells[i].mine) continue;
        state.cells[i].mine = true;
        n += 1;
      }
      state.cells.forEach((c, i) => { c.n = nbrs(i).filter((j) => state.cells[j].mine).length; });
      state.placed = true;
      timer = setInterval(() => { if (!document.hidden) { secs += 1; timeEl.textContent = p3(secs); } }, 1000);
    };
    const finish = (won, hitIdx) => {
      state.over = true;
      stopClock();
      state.cells.forEach((c, i) => {
        if (c.mine && !c.flag) { c.open = true; if (i === hitIdx) c.boom = true; }
        if (!won && c.flag && !c.mine) { c.wrong = true; c.flag = false; c.open = true; c.n = 0; }
        if (won && c.mine) c.flag = true;
      });
      cells.forEach((c, i) => paint(i));
      if (won) {
        face.textContent = '8)';
        minesEl.textContent = '000';
        let t = `Cleared in ${secs} seconds!`;
        if (!best || secs < best) { best = secs; t += ' New fastest time!'; try { localStorage.setItem(KEY, String(best)); } catch (err) { /* ignore */ } }
        msg.textContent = t;
      } else {
        face.textContent = 'x(';
        msg.textContent = 'BOOM. Press the face to try again.';
      }
    };
    const reveal = (i) => {
      const stack = [i];
      while (stack.length) {
        const k = stack.pop();
        const s = state.cells[k];
        if (s.open || s.flag) continue;
        s.open = true;
        state.opened += 1;
        paint(k);
        if (s.n === 0 && !s.mine) nbrs(k).forEach((j) => stack.push(j));
      }
    };
    const dig = (i) => {
      if (state.over) return;
      const s = state.cells[i];
      if (s.flag) return;
      if (s.open) {
        // chord: open neighbours if flag count matches
        if (s.n && nbrs(i).filter((j) => state.cells[j].flag).length === s.n) {
          for (const j of nbrs(i)) {
            const t = state.cells[j];
            if (!t.flag && !t.open) { if (t.mine) { t.boom = true; finish(false, j); return; } reveal(j); }
          }
          if (state.opened === rows * cols - mineCount) finish(true);
        }
        return;
      }
      if (!state.placed) place(i);
      if (s.mine) { s.boom = true; finish(false, i); return; }
      reveal(i);
      if (state.opened === rows * cols - mineCount) finish(true);
    };
    const flag = (i) => {
      if (state.over) return;
      const s = state.cells[i];
      if (s.open) return;
      s.flag = !s.flag;
      paint(i);
      showMines();
    };

    for (let i = 0; i < rows * cols; i += 1) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ik-minesweeper-lite__cell';
      b.tabIndex = i === 0 ? 0 : -1;
      b.dataset.i = String(i);
      gridEl.appendChild(b);
      cells.push(b);
    }
    const focusCell = (i) => { cells[focusIdx].tabIndex = -1; focusIdx = i; cells[i].tabIndex = 0; cells[i].focus(); };

    let pressTimer = 0;
    let longPressed = false;
    gridEl.addEventListener('click', (ev) => {
      const b = ev.target.closest('.ik-minesweeper-lite__cell');
      if (!b) return;
      if (longPressed) { longPressed = false; return; }
      const i = Number(b.dataset.i);
      if (flagMode) flag(i); else dig(i);
    });
    gridEl.addEventListener('contextmenu', (ev) => {
      const b = ev.target.closest('.ik-minesweeper-lite__cell');
      if (!b) return;
      ev.preventDefault();
      flag(Number(b.dataset.i));
    });
    gridEl.addEventListener('pointerdown', (ev) => {
      if (ev.pointerType !== 'touch') return;
      const b = ev.target.closest('.ik-minesweeper-lite__cell');
      if (!b) return;
      pressTimer = setTimeout(() => { longPressed = true; flag(Number(b.dataset.i)); }, 450);
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => gridEl.addEventListener(n, () => clearTimeout(pressTimer)));
    gridEl.addEventListener('keydown', (ev) => {
      const b = ev.target.closest('.ik-minesweeper-lite__cell');
      if (!b) return;
      const i = Number(b.dataset.i);
      const r = Math.floor(i / cols);
      const c = i % cols;
      let to = -1;
      if (ev.key === 'ArrowRight' && c < cols - 1) to = i + 1;
      else if (ev.key === 'ArrowLeft' && c > 0) to = i - 1;
      else if (ev.key === 'ArrowDown' && r < rows - 1) to = i + cols;
      else if (ev.key === 'ArrowUp' && r > 0) to = i - cols;
      if (to >= 0) { ev.preventDefault(); focusCell(to); } else if (ev.key === 'f' || ev.key === 'F') { ev.preventDefault(); flag(i); }
    });
    face.addEventListener('click', newGame);
    flagBtn.addEventListener('click', () => {
      flagMode = !flagMode;
      flagBtn.setAttribute('aria-pressed', String(flagMode));
      flagBtn.textContent = `Flag mode: ${flagMode ? 'on' : 'off'}`;
    });
    newGame();
    void reduce;
  });
})();
