(() => {
  'use strict';
  document.querySelectorAll('.ik-product-gallery-tags').forEach((root) => {
    const chips = [...root.querySelectorAll('.ik-product-gallery-tags__chip')];
    const cards = [...root.querySelectorAll('.ik-product-gallery-tags__card')];
    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const f = chip.dataset.filter;
        chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
        cards.forEach((card) => { card.hidden = f !== 'all' && card.dataset.kind !== f; });
      });
    });
    root.querySelectorAll('a[href="#"]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
  });
})();
