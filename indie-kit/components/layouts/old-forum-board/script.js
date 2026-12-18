(() => {
  'use strict';

  document.querySelectorAll('.ik-old-forum-board').forEach((root) => {
    root.querySelectorAll('.ik-old-forum-board__fold').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.closest('.ik-old-forum-board__cat');
        if (!cat) return;
        const closed = cat.toggleAttribute('data-ik-closed');
        btn.setAttribute('aria-expanded', String(!closed));
        btn.textContent = closed ? '+' : '\u2212';
      });
    });
  });
})();
