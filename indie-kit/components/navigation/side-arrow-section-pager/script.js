(() => {
  'use strict';
  const P = '.ik-side-arrow-section-pager';

  document.querySelectorAll(P).forEach((root) => {
    const sections = [...root.querySelectorAll(P + '__section')];
    const prev = root.querySelector(P + '__arrow--prev');
    const next = root.querySelector(P + '__arrow--next');
    const num = root.querySelector(P + '__num');
    const total = root.querySelector(P + '__total');
    if (!sections.length || !prev || !next) return;
    const loop = root.dataset.ikLoop === 'true';
    let index = Math.max(0, sections.findIndex((s) => !s.hidden));
    if (total) total.textContent = String(sections.length);

    function show(to, dir) {
      index = to;
      root.style.setProperty('--ik-dir', dir < 0 ? '-20px' : '20px');
      sections.forEach((s, i) => { s.hidden = i !== index; });
      if (num) num.textContent = String(index + 1);
      prev.disabled = !loop && index === 0;
      next.disabled = !loop && index === sections.length - 1;
    }
    function step(dir) {
      const n = sections.length;
      let to = index + dir;
      if (loop) to = (to + n) % n;
      if (to < 0 || to >= n) return;
      show(to, dir);
    }

    prev.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    root.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') { step(-1); event.preventDefault(); }
      if (event.key === 'ArrowRight') { step(1); event.preventDefault(); }
    });
    root.tabIndex = -1;
    show(index, 1);
  });
})();
