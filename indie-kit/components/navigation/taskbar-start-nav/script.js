(() => {
  'use strict';

  document.querySelectorAll('.ik-taskbar-start-nav').forEach((root) => {
    const start = root.querySelector('.ik-taskbar-start-nav__start');
    const menu = root.querySelector('.ik-taskbar-start-nav__menu');
    const items = [...root.querySelectorAll('.ik-taskbar-start-nav__item')];
    const winTitle = root.querySelector('.ik-taskbar-start-nav__wintitle');
    const h1 = root.querySelector('.ik-taskbar-start-nav__h1');
    const text = root.querySelector('.ik-taskbar-start-nav__text');
    const task = root.querySelector('.ik-taskbar-start-nav__task');
    const clock = root.querySelector('.ik-taskbar-start-nav__clock');
    if (!start || !menu) return;

    const setMenu = (open, focusFirst) => {
      menu.hidden = !open;
      start.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open && focusFirst) items[0].focus();
    };

    start.addEventListener('click', () => setMenu(menu.hidden, true));
    // data-ik-open="true" shows the menu on load (without moving focus), so a demo opens mid-click.
    if (root.dataset.ikOpen === 'true') setMenu(true, false);

    items.forEach((it, i) => {
      it.addEventListener('click', (e) => {
        if (it.dataset.title) {
          e.preventDefault();
          if (winTitle) winTitle.textContent = it.dataset.title;
          if (task) task.textContent = it.dataset.title;
          if (h1) h1.textContent = it.dataset.h1 || '';
          if (text) text.textContent = it.dataset.text || '';
        }
        setMenu(false);
        start.focus();
      });
      it.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
      });
    });

    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.hidden) { setMenu(false); start.focus(); }
    });
    document.addEventListener('click', (e) => { if (!root.contains(e.target)) setMenu(false); });

    // The clock only ticks once a minute; there is no sweeping hand, so nothing animates.
    // prefers-reduced-motion needs no special case here.
    const tick = () => {
      if (!clock) return;
      const d = new Date();
      clock.textContent = d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0');
      clock.setAttribute('datetime', d.toISOString());
    };
    tick();
    const timer = setInterval(tick, 30000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
    window.addEventListener('pagehide', () => clearInterval(timer));
  });
})();
