(() => {
  'use strict';

  // Demo behaviour: links go nowhere, so move the "current page" mark to the clicked button.
  // On a real site every page marks its own button in the HTML and this file can be dropped.
  document.querySelectorAll('.ik-icon-button-nav').forEach((root) => {
    const buttons = [...root.querySelectorAll('.ik-icon-button-nav__btn')];
    buttons.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        if (btn.getAttribute('href') === '#') e.preventDefault();
        buttons.forEach((b) => b.removeAttribute('aria-current'));
        btn.setAttribute('aria-current', 'page');
      });
    });
  });
})();
