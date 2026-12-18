(() => {
  'use strict';

  document.querySelectorAll('.ik-parlour-welcome-friendly-ghosts').forEach((root) => {
    const rooms = [...root.querySelectorAll('[data-ik-room]')];
    const note = root.querySelector('.ik-parlour-welcome-friendly-ghosts__note');
    const fill = root.querySelector('.ik-parlour-welcome-friendly-ghosts__fill');
    const pct = root.querySelector('.ik-parlour-welcome-friendly-ghosts__pct');

    rooms.forEach((btn) => {
      btn.setAttribute('aria-pressed', 'false');
      btn.addEventListener('click', () => {
        rooms.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        const warmth = parseInt(btn.dataset.ikWarmth, 10) || 0;
        note.textContent = btn.dataset.ikNote;
        fill.style.width = `${warmth}%`;
        pct.textContent = `${warmth}%`;
      });
    });
  });
})();
