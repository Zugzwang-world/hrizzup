(() => {
  'use strict';

  document.querySelectorAll('.ik-sitemap-page').forEach((root) => {
    const setDir = (btn, open) => {
      const node = btn.closest('.ik-sitemap-page__node');
      if (!node) return;
      node.classList.toggle('ik-sitemap-page__node--closed', !open);
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = `${open ? '\u25BE' : '\u25B8'} ${btn.textContent.slice(2)}`;
    };

    root.addEventListener('click', (e) => {
      const dir = e.target.closest('.ik-sitemap-page__dir');
      if (dir) { setDir(dir, dir.getAttribute('aria-expanded') !== 'true'); return; }
      const all = e.target.closest('[data-ik-all]');
      if (all) {
        const open = all.dataset.ikAll === 'open';
        root.querySelectorAll('.ik-sitemap-page__dir').forEach((b) => setDir(b, open));
        return;
      }
      if (e.target.closest('a[href="#"]')) e.preventDefault();
    });
  });
})();
