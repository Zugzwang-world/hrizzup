(() => {
  'use strict';
  const KEY = 'ik:bingo-card';
  const LETTERS = ['B', 'I', 'N', 'G', 'O'];
  const LINES = [];
  for (let i = 0; i < 5; i += 1) {
    LINES.push([0, 1, 2, 3, 4].map((j) => i * 5 + j));
    LINES.push([0, 1, 2, 3, 4].map((j) => j * 5 + i));
  }
  LINES.push([0, 6, 12, 18, 24], [4, 8, 12, 16, 20]);

  const shuffle = (a) => {
    for (let i = a.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  // Column c holds numbers c*15+1 .. c*15+15. Index = row*5 + col.
  const makeCard = () => {
    const nums = new Array(25);
    for (let c = 0; c < 5; c += 1) {
      const pool = shuffle(Array.from({ length: 15 }, (_, k) => c * 15 + k + 1)).slice(0, 5);
      for (let r = 0; r < 5; r += 1) nums[r * 5 + c] = pool[r];
    }
    nums[12] = 0;
    return nums;
  };
  const label = (n) => LETTERS[Math.floor((n - 1) / 15)] + n;

  document.querySelectorAll('.ik-bingo-card').forEach((root) => {
    const grid = root.querySelector('[data-ik-grid]');
    const banner = root.querySelector('[data-ik-banner]');
    const ball = root.querySelector('[data-ik-ball]');
    const recent = root.querySelector('[data-ik-recent]');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let nums = makeCard();
    let dabbed = new Array(25).fill(false);
    let called = [];
    const cells = [];

    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.nums.length === 25 && s.dabbed.length === 25) { nums = s.nums; dabbed = s.dabbed.map(Boolean); called = s.called.filter(Number.isInteger); }
    } catch (err) { /* fresh card */ }
    dabbed[12] = true;

    const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ nums, dabbed, called })); } catch (err) { /* ignore */ } };

    nums.forEach((n, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ik-bingo-card__cell' + (n === 0 ? ' ik-bingo-card__cell--free' : '');
      b.addEventListener('click', () => {
        if (n === 0) return;
        dabbed[i] = !dabbed[i];
        refresh();
        save();
      });
      grid.appendChild(b);
      cells.push(b);
    });

    const refresh = () => {
      const wins = new Set();
      let any = false;
      LINES.forEach((line) => {
        if (line.every((i) => dabbed[i])) { any = true; line.forEach((i) => wins.add(i)); }
      });
      nums.forEach((n, i) => {
        const b = cells[i];
        b.textContent = n === 0 ? 'FREE' : String(n);
        b.setAttribute('aria-pressed', String(dabbed[i]));
        b.setAttribute('aria-label', n === 0 ? 'Free space, dabbed' : label(n) + (dabbed[i] ? ', dabbed' : ''));
        b.classList.toggle('ik-bingo-card__cell--win', wins.has(i));
        b.classList.toggle('ik-bingo-card__cell--called', n !== 0 && called.includes(n) && !dabbed[i]);
      });
      if (any && banner.hidden) banner.hidden = false;
      if (!any) banner.hidden = true;
      if (called.length) {
        const last = called[called.length - 1];
        ball.textContent = label(last);
        ball.setAttribute('aria-label', 'Last number called: ' + label(last));
        recent.textContent = 'Earlier: ' + (called.slice(-6, -1).reverse().map(label).join(', ') || 'none') + '. ' + called.length + ' of 75 called.';
      } else {
        ball.textContent = '--';
        ball.setAttribute('aria-label', 'Last number called: none yet');
        recent.textContent = 'Press the button to draw a ball.';
      }
    };

    root.querySelector('[data-ik-call]').addEventListener('click', () => {
      if (called.length >= 75) { recent.textContent = 'All 75 balls are out. Start a new card!'; return; }
      let n;
      do { n = Math.floor(Math.random() * 75) + 1; } while (called.includes(n));
      called.push(n);
      refresh();
      save();
      if (!reduce.matches) { ball.classList.remove('is-rolling'); void ball.offsetWidth; ball.classList.add('is-rolling'); }
    });
    root.querySelector('[data-ik-new]').addEventListener('click', () => {
      nums = makeCard();
      dabbed = new Array(25).fill(false);
      dabbed[12] = true;
      called = [];
      refresh();
      save();
    });

    refresh();
  });
})();
