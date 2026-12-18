(() => {
  'use strict';

  document.querySelectorAll('.ik-toybox-new-wip-tags').forEach((root) => {
    const buttons = root.querySelectorAll('.ik-toybox-new-wip-tags__filter');
    const drawers = root.querySelectorAll('.ik-toybox-new-wip-tags__drawer');

    buttons.forEach((btn) => btn.addEventListener('click', () => {
      const want = btn.dataset.ikShow;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      drawers.forEach((d) => {
        const has = (d.dataset.ikTags || '').split(' ').includes(want);
        d.classList.toggle('is-dim', want !== 'all' && !has);
      });
    }));

    root.querySelectorAll('.ik-toybox-new-wip-tags__plate').forEach((a) => {
      a.addEventListener('click', (e) => e.preventDefault());
    });
  });
})();
