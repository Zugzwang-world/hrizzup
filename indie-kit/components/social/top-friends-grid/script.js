(() => {
  'use strict';
  const KEY = 'ik:top-friends-grid';

  document.querySelectorAll('.ik-top-friends-grid').forEach((root) => {
    const grid = root.querySelector('.ik-top-friends-grid__grid');
    const msg = root.querySelector('.ik-top-friends-grid__msg');
    const cells = [...grid.children];
    const original = cells.map((c) => c.dataset.id);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let selected = null;

    const byId = (id) => cells.find((c) => c.dataset.id === id);
    const names = (c) => c.querySelector('.ik-top-friends-grid__name').textContent;
    const ordinal = (n) => ['1st', '2nd', '3rd'][n - 1] || `${n}th`;

    const paint = () => {
      [...grid.children].forEach((c, i) => {
        c.querySelector('.ik-top-friends-grid__rank').textContent = `#${i + 1}`;
        c.querySelector('.ik-top-friends-grid__pick').setAttribute('aria-pressed', String(c === selected));
      });
    };
    const save = () => {
      try { localStorage.setItem(KEY, JSON.stringify([...grid.children].map((c) => c.dataset.id))); } catch (err) { /* ignore */ }
    };
    const place = (ids) => ids.forEach((id) => { const c = byId(id); if (c) grid.appendChild(c); });

    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (Array.isArray(saved) && saved.length === cells.length) place(saved);
    } catch (err) { /* ignore */ }

    cells.forEach((c) => c.querySelector('.ik-top-friends-grid__pick').addEventListener('click', () => {
      selected = selected === c ? null : c;
      msg.textContent = selected ? `${names(c)} is picked.` : 'Nobody picked yet.';
      paint();
    }));

    const move = (dir) => {
      if (!selected) { msg.textContent = 'Pick a friend first!'; return; }
      const list = [...grid.children];
      const i = list.indexOf(selected);
      const j = i + dir;
      if (j < 0 || j >= list.length) { msg.textContent = `${names(selected)} can't go any ${dir < 0 ? 'higher' : 'lower'}.`; return; }
      if (dir < 0) grid.insertBefore(selected, list[j]);
      else grid.insertBefore(selected, list[j].nextSibling);
      msg.textContent = `${names(selected)} is now ${ordinal(j + 1)}.`;
      if (!reduced) {
        selected.classList.remove('is-moved');
        void selected.offsetWidth;
        selected.classList.add('is-moved');
      }
      paint();
      save();
      selected.querySelector('.ik-top-friends-grid__pick').focus();
    };

    root.querySelectorAll('.ik-top-friends-grid__btn').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.act === 'earlier') move(-1);
      else if (b.dataset.act === 'later') move(1);
      else {
        place(original);
        selected = null;
        msg.textContent = 'Back to the original ranking.';
        paint();
        save();
      }
    }));
    paint();
  });
})();
