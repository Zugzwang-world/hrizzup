(() => {
  'use strict';
  const KEY = 'ik:pixel-cloud-tile-strip';

  document.querySelectorAll('.ik-pixel-cloud-tile-strip').forEach((root) => {
    const tiles = Math.max(1, parseInt(root.dataset.ikTiles, 10) || 5);
    root.style.setProperty('--ik-tiles', String(tiles));
    const state = { night: false, gap: false };

    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && typeof saved === 'object') {
        state.night = !!saved.night;
        state.gap = !!saved.gap;
      }
    } catch (err) { /* ignore a broken saved value */ }

    const paint = () => {
      if (state.night) root.setAttribute('data-ik-mode', 'night'); else root.removeAttribute('data-ik-mode');
      if (state.gap) root.setAttribute('data-ik-gap', 'on'); else root.removeAttribute('data-ik-gap');
      root.querySelectorAll('[data-ik-toggle]').forEach((btn) => {
        btn.setAttribute('aria-pressed', String(state[btn.dataset.ikToggle]));
      });
    };

    root.querySelectorAll('[data-ik-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.ikToggle;
        state[k] = !state[k];
        paint();
        try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (err) { /* ignore */ }
      });
    });
    paint();
  });
})();
