(() => {
  'use strict';

  document.querySelectorAll('.ik-game-thumb-detail-flip').forEach((root) => {
    const q = (s) => root.querySelector(`.ik-game-thumb-detail-flip__${s}`);
    const grid = q('grid');
    const bar = q('bar');
    const detail = q('detail');
    const art = q('art');
    let opener = null;

    const close = () => {
      detail.hidden = true;
      grid.hidden = false;
      bar.hidden = false;
      if (opener) opener.focus();
    };

    root.querySelectorAll('.ik-game-thumb-detail-flip__thumb').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = btn.dataset;
        opener = btn;
        q('name').textContent = d.ikTitle;
        q('date').textContent = d.ikDate;
        q('engine').textContent = d.ikEngine;
        q('blurb').textContent = d.ikBlurb;
        const n = Math.max(0, Math.min(5, parseInt(d.ikRating, 10) || 0));
        const stars = q('stars');
        stars.textContent = '\u2605'.repeat(n) + '\u2606'.repeat(5 - n);
        stars.setAttribute('aria-label', `${n} out of 5`);
        art.textContent = '';
        art.appendChild(btn.querySelector('svg').cloneNode(true));
        grid.hidden = true;
        bar.hidden = true;
        detail.hidden = false;
        detail.focus();
      });
    });

    q('back').addEventListener('click', close);
    // Clicking the big picture also returns to the picker.
    art.addEventListener('click', close);
    root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !detail.hidden) close(); });
  });
})();
