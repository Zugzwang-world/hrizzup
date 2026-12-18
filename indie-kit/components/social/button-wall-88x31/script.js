(() => {
  'use strict';
  const P = 'ik-button-wall-88x31';

  document.querySelectorAll('.' + P).forEach((root) => {
    const grid = root.querySelector('.' + P + '__grid');
    const status = root.querySelector('.' + P + '__status');
    const shuffle = root.querySelector('.' + P + '__shuffle');
    if (!grid) return;

    // Demo links go nowhere; knocking just says who answered.
    grid.addEventListener('click', (ev) => {
      const a = ev.target.closest('.' + P + '__btn');
      if (!a || !grid.contains(a)) return;
      ev.preventDefault();
      if (status) status.textContent = 'knock knock... ' + (a.dataset.ikSite || 'a neighbour') + ' waves back';
    });

    if (shuffle) {
      shuffle.addEventListener('click', () => {
        const items = Array.from(grid.children);
        for (let i = items.length - 1; i > 0; i -= 1) {
          const j = Math.floor(Math.random() * (i + 1));
          const t = items[i];
          items[i] = items[j];
          items[j] = t;
        }
        items.forEach((li) => grid.appendChild(li));
        if (status) status.textContent = 'wall reshuffled';
      });
    }
  });
})();
