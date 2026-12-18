(() => {
  'use strict';
  const KEY = 'ik:gradient-shift';

  document.querySelectorAll('.ik-gradient-shift').forEach((root) => {
    const chips = [...root.querySelectorAll('[data-ik-pick]')];
    if (!chips.length) return;

    const apply = (name) => {
      root.dataset.ikPalette = name;
      chips.forEach((chip) => chip.setAttribute('aria-pressed', String(chip.dataset.ikPick === name)));
    };

    // Remember the visitor's choice, but only if it is one of ours.
    try {
      const saved = localStorage.getItem(KEY);
      if (saved && chips.some((chip) => chip.dataset.ikPick === saved)) apply(saved);
    } catch (err) { /* private mode: carry on without memory */ }

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        apply(chip.dataset.ikPick);
        try { localStorage.setItem(KEY, chip.dataset.ikPick); } catch (err) { /* ignore */ }
      });
    });
  });
})();
