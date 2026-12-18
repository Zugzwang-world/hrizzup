(() => {
  'use strict';
  document.querySelectorAll('.ik-index-card-grid').forEach((root) => {
    const tabs = [...root.querySelectorAll('.ik-index-card-grid__tab')];
    const cards = [...root.querySelectorAll('.ik-index-card-grid__card')];
    const count = root.querySelector('.ik-index-card-grid__count');

    const show = (kind) => {
      let n = 0;
      cards.forEach((card) => {
        const match = kind === 'all' || card.dataset.ikKind === kind;
        card.hidden = !match;
        if (match) n += 1;
      });
      tabs.forEach((tab) => tab.setAttribute('aria-pressed', String(tab.dataset.ikFilter === kind)));
      root.dataset.ikActive = kind;
      if (count) count.textContent = `${n} card${n === 1 ? '' : 's'}`;
    };

    tabs.forEach((tab) => tab.addEventListener('click', () => show(tab.dataset.ikFilter)));
    show(root.dataset.ikActive || 'all');
  });
})();
