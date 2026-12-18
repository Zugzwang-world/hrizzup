(() => {
  'use strict';
  const KEY = 'ik:file-folder-tabs';

  document.querySelectorAll('.ik-file-folder-tabs').forEach((root) => {
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    if (!tabs.length) return;
    const panelFor = (tab) => root.querySelector(`#${tab.getAttribute('aria-controls')}`);

    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const p = panelFor(t);
        if (p) p.hidden = !on;
      });
      if (focus) tab.focus();
      try { localStorage.setItem(KEY, String(tabs.indexOf(tab))); } catch (err) { /* not saved */ }
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab, false));
      tab.addEventListener('keydown', (e) => {
        let next = null;
        if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') next = tabs[0];
        else if (e.key === 'End') next = tabs[tabs.length - 1];
        if (!next) return;
        e.preventDefault();
        select(next, true);
      });
    });

    let start = tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true');
    try {
      const saved = parseInt(localStorage.getItem(KEY), 10);
      if (!Number.isNaN(saved) && tabs[saved]) start = saved;
    } catch (err) { /* ignore */ }
    select(tabs[Math.max(start, 0)], false);
  });
})();
