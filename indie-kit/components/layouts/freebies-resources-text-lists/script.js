(() => {
  'use strict';

  document.querySelectorAll('.ik-freebies-resources-text-lists').forEach((root) => {
    const find = root.querySelector('.ik-freebies-resources-text-lists__find');
    const count = root.querySelector('.ik-freebies-resources-text-lists__count');
    const items = [...root.querySelectorAll('.ik-freebies-resources-text-lists__block li')];
    const blocks = [...root.querySelectorAll('.ik-freebies-resources-text-lists__block')];

    // Jump links flash their section instead of scrolling the demo page away.
    root.querySelectorAll('.ik-freebies-resources-text-lists__jump a').forEach((a) => {
      a.addEventListener('click', (ev) => {
        ev.preventDefault();
        const block = root.querySelector(`[data-ik-section="${a.dataset.ikTarget}"]`);
        if (!block) return;
        block.scrollIntoView({ block: 'nearest' });
        block.classList.remove('ik-freebies-resources-text-lists__block--flash');
        void block.offsetWidth;
        block.classList.add('ik-freebies-resources-text-lists__block--flash');
      });
    });

    find.addEventListener('input', () => {
      const q = find.value.trim().toLowerCase();
      let shown = 0;
      items.forEach((li) => {
        const hit = !q || li.textContent.toLowerCase().includes(q);
        li.hidden = !hit;
        if (hit) shown += 1;
      });
      blocks.forEach((b) => { b.hidden = !b.querySelector('li:not([hidden])'); });
      count.textContent = q ? `${shown} link${shown === 1 ? '' : 's'} found` : '';
    });

    root.addEventListener('click', (ev) => {
      const a = ev.target.closest('a');
      if (a && a.getAttribute('href') === '#') ev.preventDefault();
    });
  });
})();
