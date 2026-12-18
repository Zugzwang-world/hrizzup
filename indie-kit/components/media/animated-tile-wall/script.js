(() => {
  'use strict';
  const P = 'ik-animated-tile-wall';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.' + P).forEach((root) => {
    const tiles = [...root.querySelectorAll('.' + P + '__tile')];
    const all = root.querySelector('.' + P + '__all');
    const slow = root.querySelector('.' + P + '__slow input');
    if (!tiles.length || !all) return;

    // aria-pressed="true" means the tile is playing; CSS pauses the ones that are not.
    const running = () => tiles.filter((t) => t.getAttribute('aria-pressed') === 'true').length;

    const syncAll = () => {
      const any = running() > 0;
      all.setAttribute('aria-pressed', String(any));
      all.innerHTML = any ? '&#10074;&#10074; stop all' : '&#9654; start all';
    };

    tiles.forEach((t) => {
      t.addEventListener('click', () => {
        t.setAttribute('aria-pressed', String(t.getAttribute('aria-pressed') !== 'true'));
        syncAll();
      });
    });

    all.addEventListener('click', () => {
      const on = running() === 0;
      tiles.forEach((t) => t.setAttribute('aria-pressed', String(on)));
      syncAll();
    });

    if (slow) {
      slow.addEventListener('change', () => {
        root.style.setProperty('--ik-k', slow.checked ? '3' : '1');
      });
    }

    // Visitors who prefer reduced motion start with everything paused and may opt in tile by tile.
    if (reduce.matches) tiles.forEach((t) => t.setAttribute('aria-pressed', 'false'));
    syncAll();

    // Save battery: pause every loop while the tab is hidden.
    document.addEventListener('visibilitychange', () => {
      root.classList.toggle(P + '--away', document.hidden);
    });
  });
})();
