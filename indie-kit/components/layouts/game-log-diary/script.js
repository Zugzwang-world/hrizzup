(() => {
  'use strict';

  document.querySelectorAll('.ik-game-log-diary').forEach((root) => {
    const entries = Array.from(root.querySelectorAll('.ik-game-log-diary__entry'));
    const allBtn = root.querySelector('.ik-game-log-diary__all');

    const setOpen = (entry, open) => {
      const btn = entry.querySelector('.ik-game-log-diary__toggle');
      const note = entry.querySelector('.ik-game-log-diary__note');
      entry.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      note.hidden = !open;
    };

    const sync = () => {
      if (!allBtn) return;
      const all = entries.every((e) => e.classList.contains('is-open'));
      allBtn.textContent = all ? 'close all notes' : 'open all notes';
    };

    entries.forEach((entry) => {
      entry.querySelector('.ik-game-log-diary__toggle').addEventListener('click', () => {
        setOpen(entry, !entry.classList.contains('is-open'));
        sync();
      });
    });

    if (allBtn) {
      allBtn.addEventListener('click', () => {
        const all = entries.every((e) => e.classList.contains('is-open'));
        entries.forEach((e) => setOpen(e, !all));
        sync();
      });
    }
    sync();
  });
})();
