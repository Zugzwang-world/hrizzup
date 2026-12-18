(() => {
  'use strict';
  const KEY = 'ik:sliding-puzzle';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-sliding-puzzle').forEach((root) => {
    const board = root.querySelector('.ik-sliding-puzzle__board');
    const movesEl = root.querySelector('.ik-sliding-puzzle__moves');
    const timeEl = root.querySelector('.ik-sliding-puzzle__time');
    const bestEl = root.querySelector('.ik-sliding-puzzle__best');
    const msg = root.querySelector('.ik-sliding-puzzle__msg');
    const modeBtn = root.querySelector('[data-act="mode"]');
    const peekBtn = root.querySelector('[data-act="peek"]');
    const N = 4; // the CSS positions tiles in quarters
    const total = N * N;
    let order; // order[pos] = tile id (1..15) or 0 for the gap
    let tiles = [];
    let moves = 0;
    let secs = 0;
    let timer = 0;
    let started = false;
    let won = false;
    let best = 0;
    try { best = parseInt(localStorage.getItem(KEY), 10) || 0; } catch (err) { best = 0; }
    bestEl.textContent = best ? String(best) : '--';

    const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    const pos = (id) => order.indexOf(id);
    const set = (el, r, c) => { el.style.setProperty('--ik-r', String(r)); el.style.setProperty('--ik-c', String(c)); };
    const solved = () => order.every((v, i) => v === (i + 1) % total);

    for (let id = 1; id < total; id += 1) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ik-sliding-puzzle__tile';
      const home = id - 1;
      b.style.setProperty('--ik-bx', `${((home % N) / (N - 1)) * 100}%`);
      b.style.setProperty('--ik-by', `${(Math.floor(home / N) / (N - 1)) * 100}%`);
      b.innerHTML = `<span class="ik-sliding-puzzle__face">${id}</span>`;
      b.dataset.id = String(id);
      board.appendChild(b);
      tiles[id] = b;
    }

    const layout = () => {
      for (let id = 1; id < total; id += 1) {
        const p = pos(id);
        set(tiles[id], Math.floor(p / N), p % N);
        tiles[id].classList.toggle('is-home', p === id - 1);
        tiles[id].setAttribute('aria-label', `Tile ${id}, row ${Math.floor(p / N) + 1} column ${(p % N) + 1}`);
      }
    };
    const stopClock = () => { clearInterval(timer); timer = 0; };
    const startClock = () => {
      if (timer) return;
      timer = setInterval(() => { if (!document.hidden) { secs += 1; timeEl.textContent = fmt(secs); } }, 1000);
    };
    const shuffle = () => {
      stopClock();
      order = Array.from({ length: total }, (_, i) => (i + 1) % total);
      let gap = total - 1;
      let prev = -1;
      for (let k = 0; k < 220; k += 1) {
        const r = Math.floor(gap / N);
        const c = gap % N;
        const opts = [];
        if (r > 0) opts.push(gap - N);
        if (r < N - 1) opts.push(gap + N);
        if (c > 0) opts.push(gap - 1);
        if (c < N - 1) opts.push(gap + 1);
        const choices = opts.filter((o) => o !== prev);
        const to = choices[Math.floor(Math.random() * choices.length)];
        order[gap] = order[to];
        order[to] = 0;
        prev = gap;
        gap = to;
      }
      if (solved()) { shuffle(); return; }
      moves = 0;
      secs = 0;
      started = false;
      won = false;
      movesEl.textContent = '0';
      timeEl.textContent = '0:00';
      msg.textContent = 'Shuffled. Good luck!';
      layout();
    };
    const move = (id) => {
      if (won) return false;
      const p = pos(id);
      const g = pos(0);
      const near = (Math.abs(p - g) === 1 && Math.floor(p / N) === Math.floor(g / N)) || Math.abs(p - g) === N;
      if (!near) { msg.textContent = 'That tile is stuck. Slide one next to the gap.'; return false; }
      order[g] = id;
      order[p] = 0;
      moves += 1;
      movesEl.textContent = String(moves);
      if (!started) { started = true; startClock(); }
      layout();
      if (solved()) {
        won = true;
        stopClock();
        let t = `Solved in ${moves} moves and ${fmt(secs)}!`;
        if (!best || moves < best) { best = moves; bestEl.textContent = String(best); t += ' New best!'; try { localStorage.setItem(KEY, String(best)); } catch (err) { /* ignore */ } }
        msg.textContent = t;
      } else msg.textContent = '';
      return true;
    };

    board.addEventListener('click', (ev) => {
      const b = ev.target.closest('.ik-sliding-puzzle__tile');
      if (b) move(Number(b.dataset.id));
    });
    root.addEventListener('keydown', (ev) => {
      const k = { ArrowUp: N, ArrowDown: -N, ArrowLeft: 1, ArrowRight: -1 }[ev.key];
      if (!k || ev.target.closest('.ik-sliding-puzzle__btn')) return;
      const g = pos(0);
      const from = g + k;
      const sameRow = Math.floor(from / N) === Math.floor(g / N);
      if (from < 0 || from >= total || (Math.abs(k) === 1 && !sameRow)) return;
      ev.preventDefault();
      const id = order[from];
      move(id);
      tiles[id].focus({ preventScroll: true });
    });
    root.querySelector('[data-act="shuffle"]').addEventListener('click', shuffle);
    modeBtn.addEventListener('click', () => {
      const on = !root.classList.contains('ik-sliding-puzzle--picture');
      root.classList.toggle('ik-sliding-puzzle--picture', on);
      modeBtn.setAttribute('aria-pressed', String(on));
      modeBtn.textContent = `Picture: ${on ? 'on' : 'off'}`;
    });
    const peek = (on) => {
      if (!order) return;
      root.classList.toggle('ik-sliding-puzzle--peek', on);
      if (on) {
        root._saved = order.slice();
        order = Array.from({ length: total }, (_, i) => (i + 1) % total);
      } else if (root._saved) {
        order = root._saved;
        root._saved = null;
      }
      layout();
    };
    peekBtn.addEventListener('pointerdown', () => peek(true));
    ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach((n) => peekBtn.addEventListener(n, () => { if (root._saved) peek(false); }));
    peekBtn.addEventListener('keydown', (ev) => { if ((ev.key === ' ' || ev.key === 'Enter') && !root._saved) { ev.preventDefault(); peek(true); } });
    peekBtn.addEventListener('keyup', (ev) => { if (ev.key === ' ' || ev.key === 'Enter') peek(false); });

    shuffle();
    void reduce;
  });
})();
