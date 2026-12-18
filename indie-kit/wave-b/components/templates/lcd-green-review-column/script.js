(() => {
  'use strict';

  const KEY = 'ik:lcd-green-review-column:views';

  document.querySelectorAll('.ik-lcd-green-review-column').forEach((root) => {
    // "older updates" toggle
    const more = root.querySelector('.ik-lcd-green-review-column__more');
    const older = root.querySelector('.ik-lcd-green-review-column__older');
    if (more && older) {
      more.addEventListener('click', () => {
        const open = more.getAttribute('aria-expanded') === 'true';
        more.setAttribute('aria-expanded', String(!open));
        older.hidden = open;
        more.textContent = open ? 'older updates \u2193' : 'hide older updates \u2191';
      });
    }

    // page-load counter: base number plus this browser's own visits
    const digits = root.querySelector('[data-ik-digits]');
    if (digits) {
      const base = parseInt(root.dataset.ikCount || '0', 10) || 0;
      let mine = 0;
      try {
        mine = (parseInt(localStorage.getItem(KEY) || '0', 10) || 0) + 1;
        localStorage.setItem(KEY, String(mine));
      } catch (e) {
        mine = 1;
      }
      digits.textContent = String(base + mine).padStart(7, '0');
    }
  });

  // the only motion is CSS, which honours prefers-reduced-motion on its own
})();
