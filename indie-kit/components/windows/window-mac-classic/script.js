(() => {
  'use strict';

  document.querySelectorAll('.ik-window-mac-classic').forEach((root) => {
    const win = root.querySelector('.ik-window-mac-classic__win');
    const icon = root.querySelector('.ik-window-mac-classic__icon');
    const bar = root.querySelector('.ik-window-mac-classic__titlebar');
    if (!win || !icon) return;

    const shade = () => root.classList.toggle('ik-window-mac-classic--shaded');

    root.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-ik-act]');
      if (!btn || !root.contains(btn)) return;
      const act = btn.dataset.ikAct;
      if (act === 'close') {
        win.hidden = true;
        icon.hidden = false;
        icon.focus();
      } else if (act === 'restore') {
        win.hidden = false;
        icon.hidden = true;
        if (bar) bar.focus();
      } else if (act === 'zoom') {
        root.classList.remove('ik-window-mac-classic--shaded');
        root.classList.toggle('ik-window-mac-classic--tall');
      }
    });

    if (bar) {
      bar.addEventListener('dblclick', (ev) => {
        if (!ev.target.closest('button')) shade();
      });
      bar.addEventListener('keydown', (ev) => {
        if (ev.target === bar && (ev.key === 'Enter' || ev.key === ' ')) {
          ev.preventDefault();
          shade();
        }
      });
    }
  });
})();
