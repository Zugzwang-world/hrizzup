(() => {
  'use strict';
  const KEY = 'ik:bestiary-entry';

  document.querySelectorAll('.ik-bestiary-entry').forEach((root, n) => {
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const panels = tabs.map((t) => root.querySelector(`#${t.getAttribute('aria-controls')}`));
    const check = root.querySelector('.ik-bestiary-entry__check');
    const note = root.querySelector('.ik-bestiary-entry__note');

    const select = (i, focus) => {
      tabs.forEach((t, k) => {
        t.setAttribute('aria-selected', String(k === i));
        t.tabIndex = k === i ? 0 : -1;
        panels[k].hidden = k !== i;
      });
      if (focus) tabs[i].focus();
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(i, false));
      tab.addEventListener('keydown', (event) => {
        let to = -1;
        if (event.key === 'ArrowRight') to = (i + 1) % tabs.length;
        else if (event.key === 'ArrowLeft') to = (i + tabs.length - 1) % tabs.length;
        else if (event.key === 'Home') to = 0;
        else if (event.key === 'End') to = tabs.length - 1;
        if (to >= 0) { event.preventDefault(); select(to, true); }
      });
    });

    // Remember sightings. Each entry on a page keeps its own flag.
    const key = `${KEY}:${n}`;
    const paint = () => {
      note.textContent = check.checked ? '(ticked in your field book)' : '';
    };
    try { check.checked = localStorage.getItem(key) === '1'; } catch (err) { /* ignore */ }
    check.addEventListener('change', () => {
      try { localStorage.setItem(key, check.checked ? '1' : '0'); } catch (err) { /* ignore */ }
      paint();
    });
    paint();
  });
})();
