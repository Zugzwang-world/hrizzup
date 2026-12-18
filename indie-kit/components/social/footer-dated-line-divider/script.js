(() => {
  'use strict';

  document.querySelectorAll('.ik-footer-dated-line-divider').forEach((root) => {
    const ago = root.querySelector('.ik-footer-dated-line-divider__ago');
    const btn = root.querySelector('.ik-footer-dated-line-divider__pause');

    // "N days ago", worked out from data-ik-date so the line never goes stale.
    const then = new Date(`${root.dataset.ikDate}T00:00:00`);
    if (ago && !Number.isNaN(then.getTime())) {
      const days = Math.floor((Date.now() - then.getTime()) / 86400000);
      let words = '';
      if (days <= 0) words = 'today';
      else if (days === 1) words = 'yesterday';
      else if (days < 60) words = `${days} days ago`;
      else words = `${Math.round(days / 30)} months ago`;
      ago.textContent = `(${words})`;
    }

    if (!btn) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const set = (paused) => {
      root.classList.toggle('is-paused', paused);
      btn.setAttribute('aria-pressed', String(paused));
      btn.textContent = paused ? 'wake the little vines' : 'pause the little vines';
    };
    set(reduce);
    btn.addEventListener('click', () => set(!root.classList.contains('is-paused')));
  });
})();
