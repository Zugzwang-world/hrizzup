(() => {
  'use strict';
  const KEY = 'ik:now-playing-two-shelves';

  document.querySelectorAll('.ik-now-playing-two-shelves').forEach((root) => {
    const hours = [...root.querySelectorAll('[data-ik-h]')];
    const total = root.querySelector('[data-ik-total]');
    const reset = root.querySelector('[data-ik-reset]');
    const start = hours.map((h) => parseInt(h.textContent, 10) || 0);

    const show = (vals) => {
      hours.forEach((h, i) => { h.textContent = String(vals[i]); });
      if (total) total.textContent = String(vals.reduce((a, b) => a + b, 0));
    };
    let vals = start.slice();
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (Array.isArray(saved) && saved.length === vals.length) vals = saved.map((n) => parseInt(n, 10) || 0);
    } catch (err) { /* ignore */ }
    show(vals);

    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(vals)); } catch (err) { /* ignore */ } };
    root.querySelectorAll('[data-ik-game]').forEach((btn, i) => {
      btn.addEventListener('click', () => { vals[i] += 1; show(vals); save(); });
    });
    if (reset) {
      reset.addEventListener('click', () => {
        vals = hours.map(() => 0);
        show(vals);
        save();
      });
    }
  });
})();
