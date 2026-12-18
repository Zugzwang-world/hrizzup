(() => {
  'use strict';
  const KEY = 'ik:library-due-card';
  const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const NAMES = ['P. Whitlock', 'You (hello!)', 'S. Nakamura', 'Old Mr. Finch', 'A. Quigley', 'The Vicar', 'Zofia B.', 'D. Thornbury'];

  document.querySelectorAll('.ik-library-due-card').forEach((root) => {
    const rows = [...root.querySelectorAll('.ik-library-due-card__row')];
    const status = root.querySelector('.ik-library-due-card__status');
    const stamp = root.querySelector('.ik-library-due-card__stamp');
    const reset = root.querySelector('.ik-library-due-card__reset');
    if (!rows.length || !stamp) return;
    const days = parseInt(root.dataset.ikDays, 10) || 21;
    const base = rows.filter((r) => r.classList.contains('ik-library-due-card__row--stamped')).length;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const parts = (r) => [r.querySelector('.ik-library-due-card__date'), r.querySelector('.ik-library-due-card__who')];

    const fmt = (d) => `${String(d.getDate()).padStart(2, '0')} ${MONTHS[d.getMonth()]} ${String(d.getFullYear()).slice(-2)}`;
    const fill = (r, text, who, tilt, fresh) => {
      const [dEl, wEl] = parts(r);
      dEl.textContent = text;
      dEl.style.setProperty('--ik-tilt', String(tilt));
      wEl.textContent = who;
      r.classList.add('ik-library-due-card__row--stamped');
      r.classList.toggle('ik-library-due-card__row--fresh', fresh && !reduced);
    };
    const clear = (r) => {
      const [dEl, wEl] = parts(r);
      dEl.textContent = '';
      wEl.textContent = '';
      r.classList.remove('ik-library-due-card__row--stamped', 'ik-library-due-card__row--fresh');
    };
    const say = () => {
      const n = rows.filter((r) => r.classList.contains('ik-library-due-card__row--stamped')).length;
      if (!status) return;
      status.textContent = n >= rows.length
        ? 'The card is full! Time to glue in a new one.'
        : `${n} loan${n === 1 ? '' : 's'} so far. ${rows.length - n} line${rows.length - n === 1 ? '' : 's'} left.`;
    };
    const save = () => {
      try {
        const added = rows.slice(base).filter((r) => r.classList.contains('ik-library-due-card__row--stamped')).map((r) => {
          const [d, w] = parts(r);
          return [d.textContent, w.textContent, d.style.getPropertyValue('--ik-tilt')];
        });
        localStorage.setItem(KEY, JSON.stringify(added));
      } catch (err) { /* not saved */ }
    };

    rows.forEach((r) => {
      const d = r.querySelector('.ik-library-due-card__date');
      if (d && d.dataset.tilt) d.style.setProperty('--ik-tilt', d.dataset.tilt);
    });
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (Array.isArray(saved)) saved.slice(0, rows.length - base).forEach((s, i) => fill(rows[base + i], s[0], s[1], s[2], false));
    } catch (err) { /* ignore */ }
    say();

    stamp.addEventListener('click', () => {
      const next = rows.find((r) => !r.classList.contains('ik-library-due-card__row--stamped'));
      if (!next) { say(); return; }
      const due = new Date();
      due.setDate(due.getDate() + days);
      const tilt = Math.round((Math.random() * 5 - 2.5) * 10) / 10;
      fill(next, fmt(due), NAMES[Math.floor(Math.random() * NAMES.length)], tilt, true);
      say();
      save();
    });
    if (reset) {
      reset.addEventListener('click', () => {
        rows.slice(base).forEach(clear);
        say();
        try { localStorage.removeItem(KEY); } catch (err) { /* ignore */ }
      });
    }
  });
})();
