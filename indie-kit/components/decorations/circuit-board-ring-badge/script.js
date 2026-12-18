(() => {
  'use strict';
  document.querySelectorAll('.ik-circuit-board-ring-badge').forEach((root) => {
    const sites = (root.dataset.ikSites || '').split('|').filter(Boolean);
    const name = root.querySelector('[data-ik-site]');
    const count = root.querySelector('[data-ik-count]');
    const prev = root.querySelector('[data-ik-prev]');
    const next = root.querySelector('[data-ik-next]');
    if (!sites.length || !name || !prev || !next) return;
    let i = 0;
    const show = () => {
      name.textContent = sites[i];
      if (count) count.textContent = (i + 1) + ' / ' + sites.length;
    };
    prev.addEventListener('click', () => { i = (i - 1 + sites.length) % sites.length; show(); });
    next.addEventListener('click', () => { i = (i + 1) % sites.length; show(); });
    show();
  });
})();
