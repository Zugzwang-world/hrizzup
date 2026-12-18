(() => {
  'use strict';

  document.querySelectorAll('.ik-site-directory-details').forEach((root) => {
    const drawers = [...root.querySelectorAll('details')];
    const buttons = [...root.querySelectorAll('[data-ik-action]')];

    // The directory works with no script at all; this only adds open/close all.
    buttons.forEach((b) => {
      b.addEventListener('click', () => {
        const open = b.dataset.ikAction === 'open';
        drawers.forEach((d) => { d.open = open; });
      });
    });

    root.querySelectorAll('.ik-site-directory-details__card').forEach((card) => {
      card.addEventListener('click', (e) => {
        e.preventDefault(); // demo links go nowhere
        root.querySelectorAll('.ik-site-directory-details__card').forEach((c) => c.removeAttribute('aria-current'));
        card.setAttribute('aria-current', 'page');
      });
    });
  });
})();
