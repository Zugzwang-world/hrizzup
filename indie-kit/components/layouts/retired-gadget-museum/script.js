(() => {
  'use strict';

  document.querySelectorAll('.ik-retired-gadget-museum').forEach((root) => {
    const box = root.querySelector('.ik-retired-gadget-museum__filter-box');
    const entries = [...root.querySelectorAll('.ik-retired-gadget-museum__entry')];
    if (!box) return;
    box.addEventListener('change', () => {
      entries.forEach((e) => { e.hidden = box.checked && e.dataset.ikKept !== 'yes'; });
    });
  });
})();
