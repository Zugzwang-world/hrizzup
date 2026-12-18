(() => {
  'use strict';
  document.querySelectorAll('.ik-userbox-chip-row').forEach((root) => {
    const chips = [...root.querySelectorAll('.ik-userbox-chip-row__chip')];
    const out = root.querySelector('.ik-userbox-chip-row__more');
    const idle = out ? out.textContent : '';
    chips.forEach((chip) => {
      chip.setAttribute('aria-pressed', 'false');
      chip.addEventListener('click', () => {
        const wasOn = chip.getAttribute('aria-pressed') === 'true';
        chips.forEach((c) => c.setAttribute('aria-pressed', 'false'));
        if (wasOn) { out.textContent = idle; return; }
        chip.setAttribute('aria-pressed', 'true');
        const name = chip.querySelector('.ik-userbox-chip-row__label').textContent;
        out.textContent = name + ': ' + (chip.dataset.ikMore || '');
      });
    });
  });
})();
