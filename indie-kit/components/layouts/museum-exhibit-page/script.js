(() => {
  'use strict';

  document.querySelectorAll('.ik-museum-exhibit-page').forEach((root) => {
    root.querySelectorAll('.ik-museum-exhibit-page__more').forEach((btn) => {
      const text = btn.parentElement.querySelector('.ik-museum-exhibit-page__long');
      if (!text) return;
      btn.addEventListener('click', () => {
        const open = btn.getAttribute('aria-expanded') !== 'true';
        btn.setAttribute('aria-expanded', String(open));
        btn.textContent = open ? 'Close the placard' : 'Read the placard';
        text.hidden = !open;
      });
    });
  });
})();
