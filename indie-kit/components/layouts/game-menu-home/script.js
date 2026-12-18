(() => {
  'use strict';

  document.querySelectorAll('.ik-game-menu-home').forEach((root) => {
    const items = [...root.querySelectorAll('.ik-game-menu-home__item')];
    const panels = [...root.querySelectorAll('.ik-game-menu-home__panel')];
    const status = root.querySelector('.ik-game-menu-home__status');

    const show = (name) => {
      items.forEach((b) => {
        const on = b.dataset.panel === name;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      panels.forEach((p) => { p.hidden = p.dataset.panel !== name; });
    };

    items.forEach((b, i) => {
      b.addEventListener('click', () => show(b.dataset.panel));
      b.addEventListener('keydown', (e) => {
        let next = -1;
        if (e.key === 'ArrowDown') next = (i + 1) % items.length;
        if (e.key === 'ArrowUp') next = (i - 1 + items.length) % items.length;
        if (next < 0) return;
        e.preventDefault();
        items[next].focus();
        show(items[next].dataset.panel);
      });
    });

    root.querySelectorAll('.ik-game-menu-home__slot').forEach((slot) => {
      slot.addEventListener('click', () => {
        root.querySelectorAll('.ik-game-menu-home__slot').forEach((s) => s.classList.remove('is-loaded'));
        slot.classList.add('is-loaded');
        if (status) status.textContent = 'Loaded "' + slot.dataset.slot + '". Welcome back!';
      });
    });

    const map = { scan: 'ik-game-menu-home--scan', big: 'ik-game-menu-home--big', night: 'ik-game-menu-home--night' };
    root.querySelectorAll('[data-opt]').forEach((box) => {
      box.addEventListener('change', () => {
        root.classList.toggle(map[box.dataset.opt], box.checked);
      });
    });
  });
})();
