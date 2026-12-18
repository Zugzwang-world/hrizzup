(() => {
  'use strict';
  const KEY = 'ik:section-signposts';

  document.querySelectorAll('.ik-section-signposts').forEach((root) => {
    const boards = [...root.querySelectorAll('.ik-section-signposts__board')];
    const flag = root.querySelector('.ik-section-signposts__flag');
    if (!boards.length) return;

    const nameOf = (b) => b.querySelector('.ik-section-signposts__label').textContent;

    const setCurrent = (board) => {
      boards.forEach((b) => {
        const dist = b.querySelector('.ik-section-signposts__dist');
        if (b === board) {
          b.setAttribute('aria-current', 'page');
        } else {
          b.removeAttribute('aria-current');
        }
        if (dist) {
          if (b === board) {
            if (!dist.dataset.was) dist.dataset.was = dist.textContent;
            dist.textContent = 'you are here';
          } else if (dist.dataset.was) {
            dist.textContent = dist.dataset.was;
          }
        }
      });
      if (flag) flag.textContent = nameOf(board);
    };

    // Demo links go nowhere, so choosing a board just moves "you are here".
    boards.forEach((b) => {
      b.addEventListener('click', (e) => {
        e.preventDefault();
        setCurrent(b);
        try { localStorage.setItem(KEY, nameOf(b)); } catch (err) { /* ignore */ }
      });
    });

    try {
      const saved = localStorage.getItem(KEY);
      const hit = boards.find((b) => nameOf(b) === saved);
      if (hit) setCurrent(hit);
    } catch (err) { /* ignore */ }
  });
})();
