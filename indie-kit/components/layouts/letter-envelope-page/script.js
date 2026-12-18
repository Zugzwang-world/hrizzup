(() => {
  'use strict';

  document.querySelectorAll('.ik-letter-envelope-page').forEach((root) => {
    const seal = root.querySelector('.ik-letter-envelope-page__seal');
    const fold = root.querySelector('.ik-letter-envelope-page__footer a');
    if (!seal) return;

    const set = (open) => {
      root.dataset.ikOpen = String(open);
      seal.setAttribute('aria-expanded', String(open));
    };

    seal.addEventListener('click', () => {
      set(true);
      const first = root.querySelector('.ik-letter-envelope-page__letter');
      if (first) {
        first.setAttribute('tabindex', '-1');
        first.focus({ preventScroll: true });
      }
    });

    if (fold) {
      fold.addEventListener('click', (e) => {
        e.preventDefault();
        set(false);
        seal.focus({ preventScroll: true });
      });
    }

    if (root.dataset.ikOpen === 'true') set(true);
  });
})();
