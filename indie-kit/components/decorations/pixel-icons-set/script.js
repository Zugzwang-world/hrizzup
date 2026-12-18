(() => {
  'use strict';

  const P = 'ik-pixel-icons-set';
  const tiles = [...document.querySelectorAll(`.${P}`)];

  // Behaves like a radio group: one tile is "equipped" at a time; pressing it again unequips it.
  tiles.forEach((tile) => {
    tile.addEventListener('click', () => {
      const wasOn = tile.getAttribute('aria-pressed') === 'true';
      tiles.forEach((other) => {
        other.setAttribute('aria-pressed', 'false');
        other.classList.remove(`${P}--selected`);
      });
      if (!wasOn) {
        tile.setAttribute('aria-pressed', 'true');
        tile.classList.add(`${P}--selected`);
      }
    });
  });
})();
