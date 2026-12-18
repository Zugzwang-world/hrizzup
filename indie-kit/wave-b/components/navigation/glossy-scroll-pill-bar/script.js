(() => {
  'use strict';

  const P = 'ik-glossy-scroll-pill-bar';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.' + P).forEach((root) => {
    const list = root.querySelector('.' + P + '__list');
    if (!list) return;
    const arrows = root.querySelectorAll('.' + P + '__arrow');

    const sync = () => {
      const max = list.scrollWidth - list.clientWidth - 2;
      const left = list.scrollLeft > 2;
      const right = list.scrollLeft < max;
      root.dataset.ikMoreLeft = String(left);
      root.dataset.ikMoreRight = String(right);
      arrows.forEach((btn) => {
        const back = Number(btn.dataset.ikDir) < 0;
        btn.setAttribute('aria-disabled', String(back ? !left : !right));
      });
    };

    arrows.forEach((btn) => {
      btn.addEventListener('click', () => {
        const step = Math.max(120, list.clientWidth * 0.6) * Number(btn.dataset.ikDir || 1);
        list.scrollBy({ left: step, behavior: reduce.matches ? 'auto' : 'smooth' });
      });
    });

    // Start with the current page in view, without moving the page itself.
    const current = list.querySelector('[aria-current="page"]');
    if (current && root.dataset.ikCenterCurrent !== 'false') {
      const item = current.parentElement || current;
      list.scrollLeft = Math.max(0, item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2);
    }

    list.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    sync();
  });
})();
