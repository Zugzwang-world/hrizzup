(() => {
  'use strict';
  const KEY = 'ik:ascii-block-footer-logo';

  document.querySelectorAll('.ik-ascii-block-footer-logo').forEach((root) => {
    const btn = root.querySelector('[data-ik-swap]');
    const count = Math.max(1, parseInt(root.dataset.ikThemes, 10) || 3);
    let theme = 0;
    try { theme = parseInt(localStorage.getItem(KEY), 10) || 0; } catch (err) { theme = 0; }
    const apply = () => {
      if (theme % count === 0) root.removeAttribute('data-ik-theme');
      else root.setAttribute('data-ik-theme', String(theme % count));
    };
    apply();
    if (!btn) return;
    btn.addEventListener('click', () => {
      theme = (theme + 1) % count;
      apply();
      try { localStorage.setItem(KEY, String(theme)); } catch (err) { /* private mode */ }
    });
  });
})();
