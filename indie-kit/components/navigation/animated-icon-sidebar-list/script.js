(() => {
  'use strict';
  // Demo links are href="#": mark the clicked one as the current page.
  document.querySelectorAll('.ik-animated-icon-sidebar-list').forEach((root) => {
    const links = [...root.querySelectorAll('.ik-animated-icon-sidebar-list__link')];
    links.forEach((link) => {
      link.addEventListener('click', (event) => {
        event.preventDefault();
        links.forEach((other) => other.removeAttribute('aria-current'));
        link.setAttribute('aria-current', 'page');
      });
    });
  });
})();
