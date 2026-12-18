(() => {
  'use strict';

  const KINDS = ['dots', 'stripes', 'checker', 'spin', 'blink', 'eye', 'star', 'heart', 'rain', 'wave'];
  // sizes as [columns, rows]; mostly small so the wall looks packed
  const SIZES = [[1, 1], [1, 1], [1, 1], [2, 1], [1, 2], [2, 2], [1, 1], [3, 2], [2, 1]];

  // small seeded generator so the wall is the same on every load
  const rng = (seed) => {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  document.querySelectorAll('.ik-gif-tile-flow').forEach((root) => {
    const wall = root.querySelector('.ik-gif-tile-flow__wall');
    const btn = root.querySelector('.ik-gif-tile-flow__freeze');
    if (!wall) return;
    const count = Math.max(1, parseInt(root.dataset.ikCount, 10) || 150);
    const rand = rng(parseInt(root.dataset.ikSeed, 10) || 1);
    const frag = document.createDocumentFragment();

    for (let i = 0; i < count; i += 1) {
      const tile = document.createElement('span');
      const kind = KINDS[Math.floor(rand() * KINDS.length)];
      const size = SIZES[Math.floor(rand() * SIZES.length)];
      tile.className = 'ik-gif-tile-flow__tile ik-gif-tile-flow__tile--' + kind;
      tile.style.setProperty('--h', String(Math.floor(rand() * 360)));
      tile.style.setProperty('--w', String(size[0]));
      tile.style.setProperty('--h2', String(size[1]));
      tile.style.animationDelay = '-' + (rand() * 2).toFixed(2) + 's';
      if (kind === 'eye') tile.style.setProperty('--w', '1'), tile.style.setProperty('--h2', '1');
      frag.append(tile);
    }
    wall.append(frag);

    if (btn) {
      btn.addEventListener('click', () => {
        const frozen = btn.getAttribute('aria-pressed') !== 'true';
        btn.setAttribute('aria-pressed', String(frozen));
        btn.textContent = frozen ? 'thaw the wall' : 'freeze the wall';
        root.classList.toggle('is-frozen', frozen);
      });
    }
  });
})();
