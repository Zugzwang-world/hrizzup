(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.ik-ocean-zone-depth-grid').forEach((root) => {
    const meters = root.querySelector('.ik-ocean-zone-depth-grid__meters');
    const zone = root.querySelector('.ik-ocean-zone-depth-grid__zonename');
    const targets = [0, 200, 1000, 4000, 6000];
    let shown = 0, raf = 0;
    const setText = (v) => { meters.textContent = Math.round(v) + ' m'; };
    const go = (to) => {
      cancelAnimationFrame(raf);
      if (reduce) { shown = to; setText(to); return; }
      const from = shown, t0 = performance.now();
      const step = (t) => {
        const k = Math.min(1, (t - t0) / 500);
        shown = from + (to - from) * k; setText(shown);
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    root.querySelectorAll('a[data-depth]').forEach((a, i) => {
      const on = () => { zone.textContent = a.querySelector('.ik-ocean-zone-depth-grid__name').textContent + ': ' + a.dataset.depth; go(targets[i]); };
      a.addEventListener('mouseenter', on);
      a.addEventListener('focus', on);
      a.addEventListener('click', (e) => e.preventDefault());
    });
  });
})();
