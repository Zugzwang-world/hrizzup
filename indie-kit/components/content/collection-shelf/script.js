(() => {
  'use strict';
  document.querySelectorAll('.ik-collection-shelf').forEach((root) => {
    const items = [...root.querySelectorAll('.ik-collection-shelf__item')];
    const name = root.querySelector('.ik-collection-shelf__name');
    const note = root.querySelector('.ik-collection-shelf__note');
    if (!name || !note) return;
    items.forEach((btn) => {
      btn.addEventListener('click', () => {
        const wasOn = btn.getAttribute('aria-pressed') === 'true';
        items.forEach((b) => b.setAttribute('aria-pressed', 'false'));
        if (wasOn) {
          name.textContent = 'Pick a pot';
          note.textContent = 'Every pot in here has a story and at least one chip.';
          return;
        }
        btn.setAttribute('aria-pressed', 'true');
        name.textContent = btn.dataset.ikName || '';
        note.textContent = btn.dataset.ikNote || '';
      });
    });
    if (items[0] && root.dataset.ikStart !== 'none') items[0].click();
  });
})();
