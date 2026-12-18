(() => {
  'use strict';

  document.querySelectorAll('.ik-slash-divided-footer-nav').forEach((root) => {
    const links = [...root.querySelectorAll('.ik-slash-divided-footer-nav__link')];
    const mark = (page) => {
      links.forEach((a) => {
        if (a.dataset.ikPage === page) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      });
    };
    mark(root.dataset.ikCurrent);
    // Demo only: links are "#", so clicking just moves the current-page marker.
    root.addEventListener('click', (e) => {
      const a = e.target.closest('.ik-slash-divided-footer-nav__link');
      if (!a) return;
      e.preventDefault();
      mark(a.dataset.ikPage);
    });
  });
})();
