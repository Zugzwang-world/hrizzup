(() => {
  'use strict';

  document.querySelectorAll('.ik-welcome-est-year-card').forEach((root) => {
    // Site age from the founding date.
    const founded = new Date(root.dataset.ikFounded || '');
    const years = root.querySelector('.ik-welcome-est-year-card__years');
    if (years && !Number.isNaN(founded.getTime())) {
      const now = new Date();
      let age = now.getFullYear() - founded.getFullYear();
      const before = now.getMonth() < founded.getMonth()
        || (now.getMonth() === founded.getMonth() && now.getDate() < founded.getDate());
      if (before) age -= 1;
      years.textContent = String(Math.max(0, age));
    }

    // Fandom tabs: click or arrow keys.
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const select = (i, focus) => {
      tabs.forEach((tab, n) => {
        const on = n === i;
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(tab.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (focus) tabs[i].focus();
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(i, false));
      tab.addEventListener('keydown', (ev) => {
        if (ev.key === 'ArrowRight') { ev.preventDefault(); select((i + 1) % tabs.length, true); }
        if (ev.key === 'ArrowLeft') { ev.preventDefault(); select((i - 1 + tabs.length) % tabs.length, true); }
      });
    });
  });
})();
