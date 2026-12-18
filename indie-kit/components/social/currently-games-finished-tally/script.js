(() => {
  'use strict';
  const KEY = 'ik:currently-games-finished-tally';
  const QUEUE = ['Moss & Magnet', 'Tiny Tide Pool', 'Brass Hour', 'Sleepy Siege', 'Orbit Orchard'];
  const START_NOW = 'Lanternfall Tactics';
  const START_LAST = 'Cinder Cove Salvage';

  document.querySelectorAll('.ik-currently-games-finished-tally').forEach((root) => {
    const q = (s) => root.querySelector(`.ik-currently-games-finished-tally__${s}`);
    const fill = q('fill');
    const bar = q('bar');
    const pctEl = q('pct');
    const chapEl = q('chap');
    const nowEl = q('now');
    const lastEl = q('last');
    const whenEl = q('when');
    const countEl = q('count');
    const carts = q('carts');
    const nextEl = q('next');
    const base = parseInt(root.dataset.ikFinished, 10) || 0;
    q('year').textContent = root.dataset.ikYear || String(new Date().getFullYear());

    const fresh = () => ({ pct: 60, finished: base, now: START_NOW, last: START_LAST, qi: 0, when: 'last tuesday' });
    let s = fresh();
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && typeof saved.pct === 'number') s = Object.assign(fresh(), saved);
    } catch (err) { /* ignore */ }

    function paint(isNew) {
      const pct = Math.min(100, s.pct);
      root.style.setProperty('--ik-pct', `${pct}%`);
      bar.setAttribute('aria-valuenow', String(pct));
      pctEl.textContent = String(pct);
      chapEl.textContent = String(Math.max(1, Math.ceil(pct / 10)));
      nowEl.textContent = s.now;
      lastEl.textContent = s.last;
      whenEl.textContent = s.when;
      countEl.textContent = String(s.finished).padStart(2, '0');
      nextEl.textContent = QUEUE[s.qi % QUEUE.length];
      carts.textContent = '';
      for (let i = 0; i < s.finished; i += 1) {
        const li = document.createElement('li');
        if (isNew && i === s.finished - 1) li.className = 'ik-currently-games-finished-tally__cart--new';
        carts.appendChild(li);
      }
      try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (err) { /* private mode */ }
    }

    q('advance').addEventListener('click', () => {
      s.pct += 10;
      if (s.pct >= 100) {
        // credits roll: current game becomes the last one beaten, next in queue starts
        s.last = s.now;
        s.when = 'just now';
        s.finished += 1;
        s.now = QUEUE[s.qi % QUEUE.length];
        s.qi += 1;
        s.pct = 0;
        paint(true);
      } else {
        paint(false);
      }
    });
    q('reset').addEventListener('click', () => { s = fresh(); paint(false); });
    paint(false);
  });
})();
