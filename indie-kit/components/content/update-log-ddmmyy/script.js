(() => {
  'use strict';

  document.querySelectorAll('.ik-update-log-ddmmyy').forEach((root) => {
    const entries = [...root.querySelectorAll('.ik-update-log-ddmmyy__entry')];
    const chips = [...root.querySelectorAll('.ik-update-log-ddmmyy__chip')];
    const count = root.querySelector('.ik-update-log-ddmmyy__count');
    const list = root.querySelector('.ik-update-log-ddmmyy__list');

    const apply = (value) => {
      let shown = 0;
      entries.forEach((li) => {
        const on = value === 'all' || li.dataset.ikYear === value;
        li.hidden = !on;
        if (on) shown += 1;
      });
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.ikFilter === value)));
      count.textContent = `${shown} update${shown === 1 ? '' : 's'}`;
      list.scrollTop = 0;
    };
    chips.forEach((c) => c.addEventListener('click', () => apply(c.dataset.ikFilter)));
    apply('all');
  });
})();
