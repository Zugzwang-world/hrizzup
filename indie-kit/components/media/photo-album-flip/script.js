(() => {
  'use strict';
  const P = 'ik-photo-album-flip';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const book = root.querySelector(`.${P}__book`);
    const leaves = [...root.querySelectorAll(`.${P}__leaf`)];
    const count = root.querySelector(`.${P}__count`);
    const prev = root.querySelector('[data-ik-dir="-1"]');
    const next = root.querySelector('[data-ik-dir="1"]');
    if (!book || !leaves.length) return;
    const n = leaves.length;
    let turned = Math.min(n, Math.max(0, parseInt(root.dataset.ikStart, 10) || 0)); // leaves flipped to the left

    const stack = () => {
      leaves.forEach((leaf, i) => {
        leaf.style.setProperty('--ik-z', String(i < turned ? i + 1 : n - i));
      });
    };
    const label = () => {
      if (turned === 0) return 'Closed';
      if (turned === n) return 'Back cover';
      return `Pages ${turned * 2}-${turned * 2 + 1} of ${n * 2 - 1}`;
    };
    const paint = () => {
      leaves.forEach((leaf, i) => leaf.classList.toggle('is-flipped', i < turned));
      book.classList.toggle('is-closed', turned === 0);
      book.classList.toggle('is-ended', turned === n);
      if (count) count.textContent = label();
      if (prev) prev.disabled = turned === 0;
      if (next) next.disabled = turned === n;
    };
    const go = (dir) => {
      const to = Math.min(n, Math.max(0, turned + dir));
      if (to === turned) return;
      // the leaf that moves rides on top while it turns
      const mover = leaves[dir > 0 ? turned : turned - 1];
      mover.style.setProperty('--ik-z', '50');
      turned = to;
      paint();
      const settle = () => stack();
      if (reduce) settle();
      else setTimeout(settle, 900);
    };

    stack();
    paint();
    if (prev) prev.addEventListener('click', () => go(-1));
    if (next) next.addEventListener('click', () => go(1));
    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    });
    leaves.forEach((leaf, i) => {
      leaf.addEventListener('click', () => {
        if (i === turned) go(1);
        else if (i === turned - 1) go(-1);
      });
    });
  });
})();
