(() => {
  'use strict';
  const STYLES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

  // Small deterministic random generator so the demo looks the same on every load.
  const rng = (seed) => {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  };

  document.querySelectorAll('.ik-ransom-note-letters').forEach((root) => {
    const targets = [...root.querySelectorAll('[data-ik-cut]')];
    const button = root.querySelector('.ik-ransom-note-letters__btn');
    let seed = parseInt(root.dataset.ikSeed, 10) || 1;

    const cut = () => {
      const rand = rng(seed);
      targets.forEach((el) => {
        const text = el.dataset.ikCut;
        el.textContent = '';
        el.setAttribute('aria-label', text);
        let last = -1;
        text.split(' ').forEach((word) => {
          const w = document.createElement('span');
          w.className = 'ik-ransom-note-letters__word';
          w.setAttribute('aria-hidden', 'true');
          [...word].forEach((ch) => {
            let pick = Math.floor(rand() * STYLES.length);
            if (pick === last) pick = (pick + 1) % STYLES.length;
            last = pick;
            const tile = document.createElement('span');
            tile.className = `ik-ransom-note-letters__letter ik-ransom-note-letters__letter--${STYLES[pick]}`;
            tile.textContent = rand() > 0.5 ? ch.toUpperCase() : ch.toLowerCase();
            tile.style.setProperty('--ik-rot', `${(rand() * 12 - 6).toFixed(1)}deg`);
            tile.style.setProperty('--ik-lift', `${Math.round(rand() * 8 - 4)}px`);
            tile.style.setProperty('--ik-jitter', (0.85 + rand() * 0.3).toFixed(2));
            w.appendChild(tile);
          });
          el.appendChild(w);
        });
      });
    };

    button.addEventListener('click', () => { seed += 1; cut(); });
    cut();
  });
})();
