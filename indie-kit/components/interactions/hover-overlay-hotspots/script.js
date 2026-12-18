(() => {
  'use strict';
  document.querySelectorAll('.ik-hover-overlay-hotspots').forEach((root) => {
    const spots = [...root.querySelectorAll('.ik-hover-overlay-hotspots__spot')];
    const debug = root.querySelector('.ik-hover-overlay-hotspots__debug input');
    const pinned = new Set();
    const hot = new Set();

    const paint = () => {
      const on = new Set([...pinned, ...hot]);
      root.dataset.ikActive = [...on].join(' ');
      spots.forEach((s) => s.setAttribute('aria-pressed', String(pinned.has(s.dataset.spot))));
    };

    spots.forEach((spot) => {
      const id = spot.dataset.spot;
      spot.addEventListener('pointerenter', (ev) => { if (ev.pointerType === 'mouse') { hot.add(id); paint(); } });
      spot.addEventListener('pointerleave', () => { hot.delete(id); paint(); });
      spot.addEventListener('focus', () => { hot.add(id); paint(); });
      spot.addEventListener('blur', () => { hot.delete(id); paint(); });
      // Click or tap pins the swap, so touch and keyboard users get it too.
      spot.addEventListener('click', () => {
        if (pinned.has(id)) pinned.delete(id); else pinned.add(id);
        paint();
      });
    });

    if (debug) {
      debug.addEventListener('change', () => root.classList.toggle('ik-hover-overlay-hotspots--debug', debug.checked));
    }
    paint();
  });
})();
