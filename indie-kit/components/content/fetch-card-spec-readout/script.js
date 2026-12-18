(() => {
  'use strict';
  const NAMES = ['dusk', 'paper', 'phosphor'];
  const KEY = 'ik:fetch-card-spec-readout';

  document.querySelectorAll('.ik-fetch-card-spec-readout').forEach((root) => {
    const btn = root.querySelector('[data-ik-swap]');
    const label = root.querySelector('[data-ik-scheme-name]');
    if (!btn || !label) return;
    let i = parseInt(root.dataset.ikScheme, 10) || 0;
    try {
      const saved = parseInt(localStorage.getItem(KEY), 10);
      if (saved >= 0 && saved < NAMES.length) i = saved;
    } catch (err) { /* private mode: ignore */ }
    const apply = () => {
      root.dataset.ikScheme = String(i);
      label.textContent = NAMES[i];
    };
    apply();
    btn.addEventListener('click', () => {
      i = (i + 1) % NAMES.length;
      apply();
      try { localStorage.setItem(KEY, String(i)); } catch (err) { /* ignore */ }
    });
  });
})();
