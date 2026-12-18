(() => {
  'use strict';
  const P = 'ik-index-cards-thumb-blurb-grid__';

  document.querySelectorAll('.ik-index-cards-thumb-blurb-grid').forEach((root) => {
    const chips = [...root.querySelectorAll('.' + P + 'chip')];
    const cards = [...root.querySelectorAll('.' + P + 'card')];

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        chips.forEach((c) => c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'));
        const cat = chip.dataset.cat;
        cards.forEach((card) => { card.hidden = cat !== 'all' && card.dataset.cat !== cat; });
      });
    });
  });
})();
