(() => {
  'use strict';
  const P = 'ik-viewfinder-camera-frame';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const finder = root.querySelector(`.${P}__finder`);
    const range = root.querySelector(`.${P}__range`);
    const zoomOut = root.querySelector(`.${P}__zoom`);
    const shotsOut = root.querySelector(`.${P}__shots`);
    const state = root.querySelector(`.${P}__state`);
    const flash = root.querySelector(`.${P}__flash`);
    const roll = root.querySelector(`.${P}__roll`);
    const gridBtn = root.querySelector('[data-ik-act="grid"]');
    const shutter = root.querySelector('[data-ik-act="shoot"]');
    if (!finder) return;
    let fx = 50;
    let fy = 40;
    let shots = 0;
    let timer = 0;

    const setState = (t) => { if (state) state.textContent = t; };
    // Focus near the top of the frame keeps the far hills sharp; low focus pulls the reeds sharp.
    const focusAt = (x, y) => {
      fx = Math.min(88, Math.max(12, x));
      fy = Math.min(84, Math.max(16, y));
      finder.style.setProperty('--ik-fx', `${fx}%`);
      finder.style.setProperty('--ik-fy', `${fy}%`);
      const near = Math.min(1, Math.max(0, (fy - 40) / 40));
      finder.style.setProperty('--ik-blur-far', `${(near * 5).toFixed(1)}px`);
      finder.style.setProperty('--ik-blur-near', `${((1 - near) * 5).toFixed(1)}px`);
      root.classList.add(`${P}--hunting`);
      setState('FOCUSING');
      clearTimeout(timer);
      timer = setTimeout(() => { root.classList.remove(`${P}--hunting`); setState('FOCUS OK'); }, reduce ? 0 : 450);
    };
    const shoot = () => {
      shots += 1;
      if (shotsOut) shotsOut.textContent = `${shots} shot${shots === 1 ? '' : 's'}`;
      if (flash && !reduce) { flash.classList.remove('is-on'); void flash.offsetWidth; flash.classList.add('is-on'); }
      setState('SAVED');
      if (roll) {
        const t = document.createElement('span');
        t.className = `${P}__thumb`;
        t.style.background = `linear-gradient(#6fb7e6, #f8dcb0 ${30 + (fy / 2)}%, #3f8fb5 ${50 + fy / 4}%, #243a1c)`;
        roll.prepend(t);
        while (roll.children.length > 8) roll.lastElementChild.remove();
      }
    };

    finder.addEventListener('click', (e) => {
      const r = finder.getBoundingClientRect();
      focusAt(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
    });
    finder.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') focusAt(fx - 6, fy);
      else if (e.key === 'ArrowRight') focusAt(fx + 6, fy);
      else if (e.key === 'ArrowUp') focusAt(fx, fy - 6);
      else if (e.key === 'ArrowDown') focusAt(fx, fy + 6);
      else if (e.key === 'Enter' || e.key === ' ') shoot();
      else return;
      e.preventDefault();
    });
    if (range) {
      range.addEventListener('input', () => {
        const z = Number(range.value) / 10;
        finder.style.setProperty('--ik-zoom', String(z));
        if (zoomOut) zoomOut.textContent = `${z.toFixed(1)}x`;
      });
    }
    if (gridBtn) {
      gridBtn.addEventListener('click', () => {
        const on = !root.classList.contains(`${P}--grid`);
        root.classList.toggle(`${P}--grid`, on);
        gridBtn.setAttribute('aria-pressed', String(on));
      });
    }
    if (shutter) shutter.addEventListener('click', shoot);
    focusAt(fx, fy);
  });
})();
