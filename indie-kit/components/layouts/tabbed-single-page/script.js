(() => {
  'use strict';
  const KEY = 'ik:tabbed-single-page';

  document.querySelectorAll('.ik-tabbed-single-page').forEach((root) => {
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    if (!tabs.length) return;

    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = root.querySelector(`#${t.getAttribute('aria-controls')}`);
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
      try { localStorage.setItem(KEY, tab.id); } catch (err) { /* ignore */ }
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab, false));
      tab.addEventListener('keydown', (e) => {
        const last = tabs.length - 1;
        let to = null;
        if (e.key === 'ArrowRight') to = i === last ? 0 : i + 1;
        if (e.key === 'ArrowLeft') to = i === 0 ? last : i - 1;
        if (e.key === 'Home') to = 0;
        if (e.key === 'End') to = last;
        if (to !== null) { e.preventDefault(); select(tabs[to], true); }
      });
    });

    try {
      const saved = tabs.find((t) => t.id === localStorage.getItem(KEY));
      if (saved) select(saved, false);
    } catch (err) { /* ignore */ }

    root.addEventListener('click', (e) => {
      if (e.target.closest('a[href="#"]')) e.preventDefault();
    });
  });
})();
