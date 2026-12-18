(() => {
  'use strict';

  document.querySelectorAll('.ik-scroll-progress-retro').forEach((root) => {
    const page = root.querySelector('.ik-scroll-progress-retro__page');
    const bar = root.querySelector('.ik-scroll-progress-retro__bar');
    const pct = root.querySelector('.ik-scroll-progress-retro__pct');
    const label = root.querySelector('.ik-scroll-progress-retro__label');
    const topBtn = root.querySelector('.ik-scroll-progress-retro__top');
    if (!page || !bar) return;

    const count = Math.max(4, parseInt(root.dataset.ikBlocks, 10) || 24);
    const blocks = [];
    for (let i = 0; i < count; i += 1) {
      const b = document.createElement('span');
      b.className = 'ik-scroll-progress-retro__block';
      bar.appendChild(b);
      blocks.push(b);
    }

    let shown = -1;
    let pending = 0;
    const MESSAGES = [
      [0, 'Reading...'], [25, 'Unfolding...'], [55, 'Creasing...'], [85, 'Launching...'], [100, 'Done!'],
    ];

    const update = () => {
      pending = 0;
      const max = page.scrollHeight - page.clientHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, page.scrollTop / max)) : 1;
      const value = Math.round(ratio * 100);
      if (value === shown) return;
      shown = value;
      const lit = Math.round(ratio * count);
      blocks.forEach((b, i) => b.classList.toggle('is-on', i < lit));
      pct.textContent = `${value}%`;
      bar.setAttribute('aria-valuenow', String(value));
      if (label) {
        let text = MESSAGES[0][1];
        MESSAGES.forEach(([from, msg]) => { if (value >= from) text = msg; });
        label.textContent = text;
      }
    };
    const queue = () => { if (!pending) pending = requestAnimationFrame(update); };

    page.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    if (topBtn) {
      topBtn.addEventListener('click', () => {
        const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        page.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
        page.focus({ preventScroll: true });
      });
    }
    update();
  });
})();
