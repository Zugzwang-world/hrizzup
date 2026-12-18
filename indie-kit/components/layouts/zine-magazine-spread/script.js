(() => {
  'use strict';

  document.querySelectorAll('.ik-zine-magazine-spread').forEach((root) => {
    const spreads = [...root.querySelectorAll('[data-ik-spread]')];
    const prev = root.querySelector('[data-ik-prev]');
    const next = root.querySelector('[data-ik-next]');
    const count = root.querySelector('[data-ik-count]');
    if (!spreads.length || !prev || !next) return;

    let index = Math.max(0, spreads.findIndex((s) => !s.hidden));

    const show = (i) => {
      index = Math.min(spreads.length - 1, Math.max(0, i));
      spreads.forEach((s, n) => { s.hidden = n !== index; });
      prev.disabled = index === 0;
      next.disabled = index === spreads.length - 1;
      if (count) count.textContent = `pages ${index * 2 + 2}-${index * 2 + 3}`;
    };
    show(index);

    prev.addEventListener('click', () => show(index - 1));
    next.addEventListener('click', () => show(index + 1));
    root.addEventListener('keydown', (e) => {
      if (e.target.closest('input, textarea')) return;
      if (e.key === 'ArrowLeft') show(index - 1);
      if (e.key === 'ArrowRight') show(index + 1);
    });
  });
})();
