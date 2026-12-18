(() => {
  'use strict';
  const KEY = 'ik:damask-floral-wallpaper';
  const WAYS = ['burgundy', 'sage', 'midnight'];
  const PREFIX = 'ik-damask-floral-wallpaper--';

  document.querySelectorAll('.ik-damask-floral-wallpaper').forEach((root) => {
    const buttons = [...root.querySelectorAll('[data-ik-pick]')];

    const apply = (way) => {
      WAYS.forEach((w) => root.classList.toggle(PREFIX + w, w === way));
      root.dataset.ikColourway = way;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ikPick === way)));
    };

    let way = WAYS.includes(root.dataset.ikColourway) ? root.dataset.ikColourway : WAYS[0];
    try {
      const saved = localStorage.getItem(KEY);
      if (WAYS.includes(saved)) way = saved;
    } catch (err) { /* storage unavailable */ }
    apply(way);

    buttons.forEach((b) => {
      b.addEventListener('click', () => {
        apply(b.dataset.ikPick);
        try { localStorage.setItem(KEY, b.dataset.ikPick); } catch (err) { /* ignore */ }
      });
    });
  });
})();
