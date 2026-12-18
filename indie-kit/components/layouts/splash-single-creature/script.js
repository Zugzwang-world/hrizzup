(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-splash-single-creature').forEach((root) => {
    const door = root.querySelector('.ik-splash-single-creature__door');
    const layer = root.querySelector('.ik-splash-single-creature__bubbles');
    if (!door || !layer) return;

    // A little burst of bubbles on click. A real page would then follow the link.
    door.addEventListener('click', (e) => {
      e.preventDefault();
      if (reduce.matches) return;
      for (let i = 0; i < 7; i++) {
        const b = document.createElement('span');
        b.className = 'ik-splash-single-creature__bubble';
        b.style.left = (i * 11 - 10) + 'px';
        b.style.setProperty('--ik-dx', (i % 2 ? 1 : -1) * (6 + i * 4) + 'px');
        b.style.animationDelay = (i * 0.06) + 's';
        layer.appendChild(b);
        setTimeout(() => b.remove(), 1500);
      }
    });
  });
})();
