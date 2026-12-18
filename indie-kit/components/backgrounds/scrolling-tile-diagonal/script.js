(() => {
  'use strict';
  const KEY = 'ik:scrolling-tile-diagonal';
  const PAUSED = 'ik-scrolling-tile-diagonal--paused';

  document.querySelectorAll('.ik-scrolling-tile-diagonal').forEach((root) => {
    const button = root.querySelector('.ik-scrolling-tile-diagonal__pause');
    if (!button) return;

    const apply = (paused) => {
      root.classList.toggle(PAUSED, paused);
      button.setAttribute('aria-pressed', String(paused));
      button.textContent = paused ? 'play wallpaper' : 'pause wallpaper';
    };

    let paused = false;
    try { paused = localStorage.getItem(KEY) === 'paused'; } catch (err) { /* ignore */ }
    apply(paused);

    button.addEventListener('click', () => {
      paused = !paused;
      apply(paused);
      try { localStorage.setItem(KEY, paused ? 'paused' : 'playing'); } catch (err) { /* ignore */ }
    });
  });
})();
