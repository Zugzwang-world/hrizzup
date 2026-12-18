(() => {
  'use strict';

  document.querySelectorAll('.ik-shrine-list-index').forEach((root) => {
    const buttons = [...root.querySelectorAll('[data-ik-set]')];
    const shrines = [...root.querySelectorAll('[data-ik-status]')];
    const shown = root.querySelector('[data-ik-shown]');
    const empty = root.querySelector('[data-ik-empty]');

    const apply = (value) => {
      let n = 0;
      shrines.forEach((s) => {
        const match = value === 'all' || s.dataset.ikStatus === value;
        s.hidden = !match;
        if (match) n += 1;
      });
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ikSet === value)));
      if (shown) shown.textContent = String(n);
      if (empty) empty.hidden = n > 0;
      root.dataset.ikFilter = value;
    };

    buttons.forEach((b) => b.addEventListener('click', () => apply(b.dataset.ikSet)));
    root.querySelectorAll('a[href="#"]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
    apply(root.dataset.ikFilter || 'all');
  });
})();
