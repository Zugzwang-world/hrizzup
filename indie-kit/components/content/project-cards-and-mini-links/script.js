(() => {
  'use strict';

  document.querySelectorAll('.ik-project-cards-and-mini-links').forEach((root) => {
    const buttons = [...root.querySelectorAll('[data-ik-filter]')];
    const rows = [...root.querySelectorAll('[data-ik-status]')];
    const empty = root.querySelector('.ik-project-cards-and-mini-links__empty');

    buttons.forEach((btn) => btn.addEventListener('click', () => {
      const want = btn.dataset.ikFilter;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      let shown = 0;
      rows.forEach((row) => {
        const hide = want !== 'all' && row.dataset.ikStatus !== want;
        row.hidden = hide;
        if (!hide) shown += 1;
      });
      if (empty) empty.hidden = shown > 0;
    }));
  });
})();
