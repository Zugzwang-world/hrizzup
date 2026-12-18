(() => {
  'use strict';
  const B = 'ik-flip-square-mosaic';
  const KEY = 'ik:flip-square-mosaic';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // The hidden picture: one letter per square, 12 across by 8 down.
  const ART = [
    '..cc....ss..',
    '.cccc..ssss.',
    '......m..ss.',
    '.....lmr....',
    '....llmrr...',
    '..bbbbbbbb..',
    'WwWwWwWwWwWw',
    'wWwWwWwWwWwW'
  ];
  const SKY = ['#5d6fd0', '#8a80d8', '#c58fc8', '#f09fa0', '#ffb98a'];
  const COLORS = {
    c: ['#ffd8e8', 'a pink cloud'],
    s: ['#ffe05a', 'the sun'],
    m: ['#3a2410', 'the mast'],
    l: ['#fff4d6', 'a cream sail'],
    r: ['#e0457b', 'a red sail'],
    b: ['#7a3f1e', 'the boat'],
    W: ['#3f8fd0', 'light water'],
    w: ['#2a62a8', 'deep water']
  };
  const PROMPTS = ['Click a square!', 'Ooh, another one!', 'Keep going...', 'Something is forming.', 'Almost a picture...', 'Fair winds!'];

  document.querySelectorAll('.' + B).forEach((root) => {
    const board = root.querySelector('.' + B + '__board');
    const prompt = root.querySelector('.' + B + '__prompt');
    const count = root.querySelector('.' + B + '__count');
    const reset = root.querySelector('.' + B + '__reset');
    if (!board) return;
    const cols = ART[0].length;
    const rows = ART.length;
    const total = cols * rows;
    board.style.setProperty('grid-template-columns', 'repeat(' + cols + ', 1fr)');
    const tiles = [];
    let rover = 0;

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const ch = ART[r][c];
        const info = COLORS[ch];
        const color = info ? info[0] : SKY[Math.min(r, SKY.length - 1)];
        const name = info ? info[1] : 'the sky';
        const t = document.createElement('button');
        t.type = 'button';
        t.className = B + '__tile';
        t.dataset.q = String((r * 2 + c * 3) % 5);
        t.style.setProperty('--ik-back', color);
        t.dataset.name = name;
        t.tabIndex = tiles.length === 0 ? 0 : -1;
        t.innerHTML = '<span class="' + B + '__card"><span class="' + B + '__face ' + B + '__face--front"></span><span class="' + B + '__face ' + B + '__face--back"></span></span>';
        t.setAttribute('aria-label', 'Square row ' + (r + 1) + ', column ' + (c + 1) + ', face down');
        t.dataset.r = String(r);
        t.dataset.c = String(c);
        board.appendChild(t);
        tiles.push(t);
      }
    }
    const at = (r, c) => (r < 0 || c < 0 || r >= rows || c >= cols ? null : tiles[r * cols + c]);
    const isUp = (t) => t.classList.contains(B + '__tile--up');

    const refresh = () => {
      const n = tiles.filter(isUp).length;
      if (count) count.textContent = n + ' of ' + total + ' squares turned over';
      const done = n === total;
      root.classList.toggle(B + '--done', done);
      if (prompt) {
        prompt.textContent = done
          ? 'A sailboat at sunset. You found it!'
          : PROMPTS[Math.min(PROMPTS.length - 2, Math.floor((n / total) * (PROMPTS.length - 1)))] || PROMPTS[0];
        if (!done && n === 0) prompt.textContent = PROMPTS[0];
      }
      return n;
    };
    const save = () => {
      try {
        localStorage.setItem(KEY, tiles.map((t) => (isUp(t) ? '1' : '0')).join(''));
      } catch (err) { /* ignore */ }
    };
    const flip = (t, delay) => {
      if (!t || isUp(t)) return;
      t.style.setProperty('--ik-delay', reduced ? '0s' : delay + 's');
      t.classList.add(B + '__tile--up');
      const r = Number(t.dataset.r) + 1;
      const c = Number(t.dataset.c) + 1;
      t.setAttribute('aria-label', 'Square row ' + r + ', column ' + c + ', shows ' + t.dataset.name);
    };

    try {
      const saved = localStorage.getItem(KEY);
      if (saved && saved.length === total) {
        [...saved].forEach((v, i) => { if (v === '1') flip(tiles[i], 0); });
      }
    } catch (err) { /* ignore */ }
    refresh();

    const focusTile = (t) => {
      tiles[rover].tabIndex = -1;
      rover = tiles.indexOf(t);
      t.tabIndex = 0;
      t.focus();
    };

    tiles.forEach((t) => {
      t.addEventListener('click', () => {
        rover = tiles.indexOf(t);
        tiles.forEach((o, i) => { o.tabIndex = i === rover ? 0 : -1; });
        const r = Number(t.dataset.r);
        const c = Number(t.dataset.c);
        flip(t, 0);
        [at(r - 1, c), at(r + 1, c), at(r, c - 1), at(r, c + 1)].forEach((n) => flip(n, 0.12));
        refresh();
        save();
      });
      t.addEventListener('keydown', (e) => {
        const r = Number(t.dataset.r);
        const c = Number(t.dataset.c);
        let n = null;
        if (e.key === 'ArrowRight') n = at(r, c + 1);
        else if (e.key === 'ArrowLeft') n = at(r, c - 1);
        else if (e.key === 'ArrowDown') n = at(r + 1, c);
        else if (e.key === 'ArrowUp') n = at(r - 1, c);
        else if (e.key === 'Home') n = at(r, 0);
        else if (e.key === 'End') n = at(r, cols - 1);
        else return;
        e.preventDefault();
        if (n) focusTile(n);
      });
    });

    if (reset) {
      reset.addEventListener('click', () => {
        tiles.forEach((t, i) => {
          t.style.setProperty('--ik-delay', reduced ? '0s' : (i % cols) * 0.02 + 's');
          t.classList.remove(B + '__tile--up');
          t.setAttribute('aria-label', 'Square row ' + (Number(t.dataset.r) + 1) + ', column ' + (Number(t.dataset.c) + 1) + ', face down');
        });
        refresh();
        save();
      });
    }
  });
})();
