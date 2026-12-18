(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-nebula-gradient').forEach((root) => {
    // Parallax: the layers slide a little against each other as the pointer moves.
    // Touch and keyboard users simply get the still, slowly drifting sky.
    const set = (x, y) => {
      root.style.setProperty('--ik-px', x.toFixed(3));
      root.style.setProperty('--ik-py', y.toFixed(3));
    };

    root.addEventListener('pointermove', (e) => {
      if (reduce.matches || e.pointerType === 'touch') return;
      const r = root.getBoundingClientRect();
      set(((e.clientX - r.left) / r.width - 0.5) * 2, ((e.clientY - r.top) / r.height - 0.5) * 2);
    });
    root.addEventListener('pointerleave', () => set(0, 0));
  });
})();
