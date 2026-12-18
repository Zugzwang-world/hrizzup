(() => {
  'use strict';

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-floating-bubbles').forEach((root) => {
    const water = root.querySelector('.ik-floating-bubbles__water');
    const scoreEl = root.querySelector('.ik-floating-bubbles__score');
    const blow = root.querySelector('.ik-floating-bubbles__blow');
    if (!water) return;

    const target = Math.max(1, parseInt(root.dataset.ikCount, 10) || 16);
    const MAX = target * 2;
    let score = 0;

    const rand = (a, b) => a + Math.random() * (b - a);

    function spawn(options) {
      const opts = options || {};
      const size = rand(14, 46);
      const bubble = document.createElement('span');
      bubble.className = 'ik-floating-bubbles__bubble';
      const left = opts.left !== undefined ? opts.left : rand(2, 94);
      bubble.style.setProperty('--ik-left', `${left}%`);
      bubble.style.setProperty('--ik-size', `${size.toFixed(0)}px`);
      // smaller bubbles drift up a little slower, like real ones in syrupy tank water
      bubble.style.setProperty('--ik-dur', `${rand(7, 13).toFixed(1)}s`);
      bubble.style.setProperty('--ik-delay', opts.burst ? `${-rand(0, 0.4).toFixed(2)}s` : `${-rand(0, 12).toFixed(1)}s`);
      bubble.style.setProperty('--ik-sway', `${rand(6, 22).toFixed(0)}px`);
      bubble.style.setProperty('--ik-rest', `${rand(8, 85).toFixed(0)}%`);
      const skin = document.createElement('span');
      skin.className = 'ik-floating-bubbles__skin';
      bubble.appendChild(skin);

      const remove = () => {
        bubble.remove();
        if (water.childElementCount < target) setTimeout(spawn, rand(200, 1200));
      };
      bubble.addEventListener('pointerdown', () => {
        if (bubble.classList.contains('ik-floating-bubbles__bubble--popped')) return;
        bubble.classList.add('ik-floating-bubbles__bubble--popped');
        score += 1;
        if (scoreEl) scoreEl.textContent = String(score);
        if (reduce.matches) remove();
        else skin.addEventListener('animationend', remove, { once: true });
      });
      water.appendChild(bubble);
    }

    for (let i = 0; i < target; i += 1) spawn();

    if (blow) {
      blow.addEventListener('click', () => {
        const centre = rand(30, 60);
        for (let i = 0; i < 8 && water.childElementCount < MAX; i += 1) {
          spawn({ left: centre + rand(-8, 8), burst: true });
        }
      });
    }

    // Surplus bubbles from "blow" rise out of the top and are then retired.
    water.addEventListener('animationiteration', (event) => {
      const bubble = event.target;
      if (event.animationName.indexOf('rise') !== -1 && water.childElementCount > target) bubble.remove();
    });

    // Nothing to animate while the tab is hidden.
    document.addEventListener('visibilitychange', () => {
      water.style.display = document.hidden ? 'none' : '';
    });
  });
})();
