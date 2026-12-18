(() => {
  'use strict';
  const ROOT = '.ik-y2k-stamp-wall-splash';
  const KEY = 'ik:y2k-stamp-wall-splash';

  document.querySelectorAll(ROOT).forEach((root) => {
    const home = root.querySelector(`${ROOT}__home`);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

    const open = (on) => {
      if (!home) return;
      home.hidden = !on;
      root.querySelectorAll('[data-ik-enter][aria-expanded]').forEach((b) => b.setAttribute('aria-expanded', on ? 'true' : 'false'));
      if (on) {
        home.setAttribute('tabindex', '-1');
        home.focus({ preventScroll: true });
        home.scrollIntoView({ block: 'center', behavior: reduce.matches ? 'auto' : 'smooth' });
      }
    };
    root.querySelectorAll('[data-ik-enter]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); open(true); }));
    root.querySelectorAll('[data-ik-leave]').forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      open(false);
      root.scrollIntoView({ block: 'start', behavior: reduce.matches ? 'auto' : 'smooth' });
    }));

    // Stamp collection
    const stamps = [...root.querySelectorAll(`${ROOT}__stamp`)];
    const count = root.querySelector(`${ROOT}__count`);
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (err) { saved = []; }
    if (!Array.isArray(saved)) saved = [];

    const refresh = () => {
      const on = stamps.filter((s) => s.getAttribute('aria-pressed') === 'true');
      if (count) count.textContent = `(${on.length} of ${stamps.length} collected)`;
      try { localStorage.setItem(KEY, JSON.stringify(on.map((s) => stamps.indexOf(s)))); } catch (err) { /* ignore */ }
    };
    stamps.forEach((s, i) => {
      s.setAttribute('aria-pressed', saved.includes(i) ? 'true' : 'false');
      s.addEventListener('click', () => {
        s.setAttribute('aria-pressed', s.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
        refresh();
      });
    });
    const reset = root.querySelector(`${ROOT}__reset`);
    if (reset) reset.addEventListener('click', () => { stamps.forEach((s) => s.setAttribute('aria-pressed', 'false')); refresh(); });
    refresh();
  });
})();
