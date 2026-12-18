(() => {
  'use strict';

  document.querySelectorAll('.ik-weekly-pick-frame').forEach((root) => {
    const slides = [...root.querySelectorAll('.ik-weekly-pick-frame__slide')];
    const prev = root.querySelector('.ik-weekly-pick-frame__prev');
    const next = root.querySelector('.ik-weekly-pick-frame__next');
    const week = root.querySelector('.ik-weekly-pick-frame__week');
    const name = root.querySelector('.ik-weekly-pick-frame__name');
    const note = root.querySelector('.ik-weekly-pick-frame__note');
    const dots = root.querySelector('.ik-weekly-pick-frame__dots');
    if (!slides.length || !prev || !next) return;

    // Slide 0 is the newest week; "earlier" walks further into the archive.
    let i = 0;
    const show = (n) => {
      i = Math.min(Math.max(n, 0), slides.length - 1);
      slides.forEach((s, k) => { s.hidden = k !== i; });
      const s = slides[i];
      if (week) week.textContent = `Week ${s.dataset.ikWeek}`;
      if (name) name.textContent = s.dataset.ikTitle || '';
      if (note) note.textContent = s.dataset.ikNote || '';
      if (dots) dots.textContent = slides.map((_, k) => (k === i ? '\u25CF' : '\u25CB')).join(' ');
      prev.disabled = i === slides.length - 1;
      next.disabled = i === 0;
    };
    prev.addEventListener('click', () => show(i + 1));
    next.addEventListener('click', () => show(i - 1));
    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') show(i + 1);
      if (e.key === 'ArrowRight') show(i - 1);
    });
    show(0);
  });
})();
