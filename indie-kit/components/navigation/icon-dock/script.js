(() => {
  'use strict';

  document.querySelectorAll('.ik-icon-dock').forEach((root) => {
    const icons = [...root.querySelectorAll('.ik-icon-dock__icon')];
    const shelf = root.querySelector('.ik-icon-dock__shelf');
    if (!icons.length || !shelf) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const max = parseFloat(root.dataset.ikMax) || 2.1;
    const reach = parseFloat(root.dataset.ikReach) || 120;
    let centres = [];
    let frame = 0;
    let lastX = null;

    const measure = () => {
      // centres are measured without the current magnification
      icons.forEach((a) => { a.style.setProperty('--ik-scale', '1'); });
      centres = icons.map((a) => {
        const r = a.getBoundingClientRect();
        return r.left + r.width / 2;
      });
    };

    const paint = (x) => {
      frame = 0;
      icons.forEach((a, i) => {
        let s = 1;
        if (x !== null && !reduce.matches) {
          const d = Math.abs(x - centres[i]) / reach;
          s = 1 + (max - 1) * Math.exp(-d * d * 2.2);
        }
        a.style.setProperty('--ik-scale', s.toFixed(3));
      });
    };

    const schedule = (x) => {
      lastX = x;
      if (!frame) frame = window.requestAnimationFrame(() => paint(lastX));
    };

    shelf.addEventListener('pointerenter', (e) => {
      measure();
      schedule(e.clientX);
    });
    shelf.addEventListener('pointermove', (e) => schedule(e.clientX));
    shelf.addEventListener('pointerleave', () => schedule(null));

    // keyboard: magnify the focused icon (and a little of its neighbours)
    icons.forEach((a, i) => {
      a.addEventListener('focus', () => {
        if (a.matches(':focus-visible')) {
          measure();
          schedule(centres[i]);
        }
      });
      a.addEventListener('blur', () => schedule(null));
      a.addEventListener('click', (e) => {
        e.preventDefault();
        icons.forEach((o) => o.removeAttribute('aria-current'));
        a.setAttribute('aria-current', 'page');
      });
    });

    window.addEventListener('resize', () => schedule(null));
  });
})();
