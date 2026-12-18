(() => {
  'use strict';

  // Each button with data-ik-say writes its line into the nearest status field.
  document.querySelectorAll('.ik-border-bevel-set__grid').forEach((grid) => {
    const status = grid.querySelector('[data-ik-status]');
    if (!status) return;
    grid.querySelectorAll('.ik-border-bevel-set__button[data-ik-say]').forEach((btn) => {
      btn.addEventListener('click', () => { status.textContent = btn.dataset.ikSay; });
    });
  });
})();
