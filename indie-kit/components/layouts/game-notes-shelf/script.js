(() => {
  'use strict';

  document.querySelectorAll('.ik-game-notes-shelf').forEach((root) => {
    root.querySelectorAll('.ik-game-notes-shelf__notes').forEach((btn) => {
      const drawer = root.querySelector('#' + btn.getAttribute('aria-controls'));
      if (!drawer) return;
      btn.addEventListener('click', () => {
        const open = btn.getAttribute('aria-expanded') !== 'true';
        btn.setAttribute('aria-expanded', String(open));
        btn.textContent = open ? 'dev notes ▾' : 'dev notes ▸';
        drawer.hidden = !open;
      });
    });
  });
})();
