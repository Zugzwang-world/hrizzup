(() => {
  'use strict';

  document.querySelectorAll('.ik-three-shelf-icon-link-sidebar').forEach((root) => {
    const links = [...root.querySelectorAll('.ik-three-shelf-icon-link-sidebar__link')];
    const mark = (page) => {
      links.forEach((a) => {
        if (a.dataset.ikPage === page) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      });
    };
    mark(root.dataset.ikCurrent);
    // Demo only: links are "#", so clicking just moves the current-page marker.
    root.addEventListener('click', (e) => {
      const a = e.target.closest('.ik-three-shelf-icon-link-sidebar__link');
      if (!a) return;
      e.preventDefault();
      mark(a.dataset.ikPage);
    });
  });
})();
