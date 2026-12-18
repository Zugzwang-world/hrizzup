(() => {
  'use strict';

  document.querySelectorAll('.ik-cliques-fanlistings').forEach((root) => {
    const cells = [...root.querySelectorAll('.ik-cliques-fanlistings__cell')];
    const chips = [...root.querySelectorAll('.ik-cliques-fanlistings__chip')];
    const count = root.querySelector('.ik-cliques-fanlistings__count');

    cells.forEach((cell) => {
      const badge = cell.querySelector('.ik-cliques-fanlistings__badge');
      badge.addEventListener('click', () => {
        badge.setAttribute('aria-pressed', String(badge.getAttribute('aria-pressed') !== 'true'));
      });
    });

    const filter = (tag) => {
      let shown = 0;
      cells.forEach((cell) => {
        const show = tag === 'all' || cell.dataset.tag === tag;
        cell.hidden = !show;
        if (show) shown += 1;
      });
      count.textContent = `showing ${shown} of ${cells.length} clubs`;
    };

    chips.forEach((chip) => chip.addEventListener('click', () => {
      chips.forEach((c) => {
        c.classList.toggle('is-on', c === chip);
        c.setAttribute('aria-pressed', String(c === chip));
      });
      filter(chip.dataset.tag);
    }));
    filter('all');
  });
})();
