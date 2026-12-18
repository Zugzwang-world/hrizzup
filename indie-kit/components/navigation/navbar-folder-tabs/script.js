(() => {
  'use strict';
  const KEY = 'ik:navbar-folder-tabs';

  document.querySelectorAll('.ik-navbar-folder-tabs').forEach((root, index) => {
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const panels = tabs.map((t) => root.querySelector('#' + t.getAttribute('aria-controls')));
    if (!tabs.length) return;

    const select = (i, focus) => {
      tabs.forEach((t, n) => {
        const on = n === i;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        if (panels[n]) panels[n].hidden = !on;
      });
      if (focus) tabs[i].focus();
      try { localStorage.setItem(KEY + ':' + index, String(i)); } catch (err) { /* private mode */ }
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(i, false));
      tab.addEventListener('keydown', (e) => {
        let next = null;
        if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = tabs.length - 1;
        if (next !== null) { e.preventDefault(); select(next, true); }
      });
    });

    try {
      const saved = parseInt(localStorage.getItem(KEY + ':' + index), 10);
      if (saved >= 0 && saved < tabs.length) select(saved, false);
    } catch (err) { /* ignore */ }
  });
})();
