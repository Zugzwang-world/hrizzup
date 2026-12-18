(() => {
  'use strict';
  const KEY = 'ik:split-screen-identity';
  const COUNT = 4;

  document.querySelectorAll('.ik-split-screen-identity').forEach((root) => {
    const button = root.querySelector('[data-ik-shuffle]');
    if (!button) return;
    let index = parseInt(root.dataset.ikPalette, 10) || 0;
    try {
      const saved = parseInt(localStorage.getItem(KEY), 10);
      if (!Number.isNaN(saved) && saved >= 0 && saved < COUNT) index = saved;
    } catch (err) { /* storage unavailable */ }
    root.dataset.ikPalette = String(index);

    button.addEventListener('click', () => {
      index = (index + 1) % COUNT;
      root.dataset.ikPalette = String(index);
      try { localStorage.setItem(KEY, String(index)); } catch (err) { /* ignore */ }
    });
  });
})();
