(() => {
  'use strict';
  const B = 'ik-pixel-doodle-pad';
  const NAMES = { 0: 'empty', 1: 'liquorice', 2: 'strawberry', 3: 'pistachio', 4: 'custard', 5: 'blueberry' };

  document.querySelectorAll('.' + B).forEach((root, n) => {
    const grid = root.querySelector('.' + B + '__grid');
    if (!grid) return;
    const size = Math.min(16, Math.max(4, parseInt(root.getAttribute('data-ik-size'), 10) || 10));
    const key = 'ik:' + B + ':' + n + ':' + size;
    const status = root.querySelector('.' + B + '__status');
    const canvas = root.querySelector('.' + B + '__preview canvas');
    const ctx = canvas ? canvas.getContext('2d') : null;
    if (canvas) { canvas.width = size; canvas.height = size; }

    // A starter doodle (a strawberry heart) so the pad never looks empty on first visit.
    const STARTER = [
      '..........',
      '.222..222.',
      '2422222222',
      '2222222222',
      '2222222222',
      '.22222222.',
      '..222222..',
      '...2222...',
      '....22....',
      '..........'
    ];
    let state = new Array(size * size).fill(0);
    if (size === STARTER.length) {
      state = STARTER.join('').split('').map((ch) => (ch === '.' ? 0 : parseInt(ch, 10)));
    }
    try {
      const saved = JSON.parse(localStorage.getItem(key) || 'null');
      if (Array.isArray(saved) && saved.length === state.length) state = saved.map((v) => Math.min(5, Math.max(0, v | 0)));
    } catch (e) { /* storage blocked: start blank */ }
    const save = () => { try { localStorage.setItem(key, JSON.stringify(state)); } catch (e) { /* ignore */ } };

    const colours = () => {
      const cs = getComputedStyle(root);
      return [null, 1, 2, 3, 4, 5].map((i) => (i ? cs.getPropertyValue('--ik-c' + i).trim() : null));
    };
    const preview = () => {
      if (!ctx) return;
      const pal = colours();
      ctx.clearRect(0, 0, size, size);
      state.forEach((c, i) => {
        if (!c) return;
        ctx.fillStyle = pal[c];
        ctx.fillRect(i % size, Math.floor(i / size), 1, 1);
      });
    };

    grid.style.gridTemplateColumns = 'repeat(' + size + ', 1fr)';
    const cells = [];
    let focusIndex = 0;
    let painting = false;
    const pick = () => {
      const r = root.querySelector('input[type="radio"]:checked');
      return r ? parseInt(r.value, 10) || 0 : 1;
    };
    const paint = (i, c) => {
      state[i] = c;
      if (c) cells[i].setAttribute('data-c', c); else cells[i].removeAttribute('data-c');
      cells[i].setAttribute('aria-label', 'row ' + (Math.floor(i / size) + 1) + ', column ' + (i % size + 1) + ', ' + NAMES[c]);
    };
    for (let i = 0; i < size * size; i += 1) {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = B + '__cell';
      cell.tabIndex = i === 0 ? 0 : -1;
      cells.push(cell);
      grid.appendChild(cell);
      paint(i, state[i]);
      cell.addEventListener('click', () => { paint(i, pick()); save(); preview(); });
    }
    // drag painting (mouse, pen and touch): find the cell under the pointer
    grid.addEventListener('pointerdown', (e) => { painting = true; if (grid.setPointerCapture) grid.setPointerCapture(e.pointerId); });
    grid.addEventListener('pointermove', (e) => {
      if (!painting) return;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const i = cells.indexOf(el);
      if (i >= 0 && state[i] !== pick()) { paint(i, pick()); preview(); }
    });
    const stop = () => { if (painting) { painting = false; save(); } };
    grid.addEventListener('pointerup', stop);
    grid.addEventListener('pointercancel', stop);

    grid.addEventListener('keydown', (e) => {
      const moves = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: size, ArrowUp: -size };
      if (!(e.key in moves)) return;
      const next = focusIndex + moves[e.key];
      if (next < 0 || next >= cells.length) return;
      if (Math.abs(moves[e.key]) === 1 && Math.floor(next / size) !== Math.floor(focusIndex / size)) return;
      e.preventDefault();
      cells[focusIndex].tabIndex = -1;
      focusIndex = next;
      cells[focusIndex].tabIndex = 0;
      cells[focusIndex].focus();
    });
    grid.addEventListener('focusin', (e) => {
      const i = cells.indexOf(e.target);
      if (i >= 0) { cells[focusIndex].tabIndex = -1; focusIndex = i; cells[i].tabIndex = 0; }
    });

    root.querySelectorAll('[data-ik-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.getAttribute('data-ik-action');
        if (act === 'clear') {
          state.forEach((c, i) => paint(i, 0));
          if (status) status.textContent = 'clean slate. go on, then.';
        } else if (act === 'flip') {
          const old = state.slice();
          old.forEach((c, i) => {
            const y = Math.floor(i / size);
            const x = i % size;
            paint(y * size + (size - 1 - x), c);
          });
          if (status) status.textContent = 'mirrored! now it faces the other way.';
        }
        save();
        preview();
      });
    });
    preview();
  });
})();
