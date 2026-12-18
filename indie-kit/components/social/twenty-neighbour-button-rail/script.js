(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-twenty-neighbour-button-rail').forEach((root) => {
    const pause = root.querySelector('.ik-twenty-neighbour-button-rail__pause');
    const size = root.querySelector('.ik-twenty-neighbour-button-rail__size');
    const readout = root.querySelector('.ik-twenty-neighbour-button-rail__readout');
    const tracks = [...root.querySelectorAll('.ik-twenty-neighbour-button-rail__track')];
    const original = 'ik-twenty-neighbour-button-rail';

    // Duplicate each belt's buttons so the loop has no seam; copies are hidden from keyboards and readers.
    const copies = tracks.map((track) => {
      const clones = [...track.children].map((li) => {
        const c = li.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        c.querySelector('a').tabIndex = -1;
        return c;
      });
      clones.forEach((c) => track.appendChild(c));
      return clones;
    });

    const setWall = (on) => {
      root.classList.toggle(`${original}--wall`, on);
      copies.flat().forEach((c) => { c.hidden = on; });
      size.setAttribute('aria-pressed', String(on));
      size.textContent = on ? 'Belt view' : 'Wall view';
    };
    if (reduce.matches) setWall(true);

    pause.addEventListener('click', () => {
      const on = pause.getAttribute('aria-pressed') !== 'true';
      pause.setAttribute('aria-pressed', String(on));
      pause.textContent = on ? 'Start belts' : 'Pause belts';
      root.classList.toggle(`${original}--paused`, on);
    });
    size.addEventListener('click', () => setWall(!root.classList.contains(`${original}--wall`)));

    root.querySelectorAll(`.${original}__btn`).forEach((a) => {
      const show = () => { readout.textContent = `${a.textContent.trim()} - 88 x 31, linked in good faith.`; };
      a.addEventListener('mouseenter', show);
      a.addEventListener('focus', show);
      a.addEventListener('click', (ev) => ev.preventDefault());
    });
  });
})();
