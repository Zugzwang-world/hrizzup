(() => {
  'use strict';

  document.querySelectorAll('.ik-uppercase-label-update-archive').forEach((root) => {
    const rows = [...root.querySelectorAll('[data-ik-kind]')];
    const chips = [...root.querySelectorAll('[data-ik-filter]')];
    const shown = root.querySelector('[data-ik-shown]');
    const total = root.querySelector('[data-ik-total]');
    const empty = root.querySelector('.ik-uppercase-label-update-archive__empty');
    const list = root.querySelector('.ik-uppercase-label-update-archive__list');
    if (total) total.textContent = String(rows.length);

    const apply = (kind) => {
      let n = 0;
      rows.forEach((row) => {
        const ok = kind === 'all' || row.dataset.ikKind === kind;
        row.hidden = !ok;
        if (ok) n += 1;
      });
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.ikFilter === kind)));
      if (shown) shown.textContent = String(n);
      if (empty) empty.hidden = n > 0;
      if (list) list.scrollTop = 0;
    };

    chips.forEach((c) => c.addEventListener('click', () => apply(c.dataset.ikFilter)));
    root.addEventListener('click', (e) => {
      if (e.target.closest('.ik-uppercase-label-update-archive__link')) e.preventDefault();
    });
    apply('all');
  });
})();
