(() => {
  'use strict';
  document.querySelectorAll('.ik-inventory-asterisk-lists').forEach((root) => {
    const links = [...root.querySelectorAll('.ik-inventory-asterisk-lists__nav a')];
    const pages = [...root.querySelectorAll('.ik-inventory-asterisk-lists__page')];
    links.forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        links.forEach((l) => (l === a ? l.setAttribute('aria-current', 'page') : l.removeAttribute('aria-current')));
        pages.forEach((p) => { p.hidden = p.dataset.page !== a.dataset.page; });
      });
    });
  });
})();
