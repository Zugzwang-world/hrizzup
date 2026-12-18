(() => {
  'use strict';

  document.querySelectorAll('.ik-faq-block').forEach((root) => {
    const items = [...root.querySelectorAll('details')];
    root.querySelectorAll('.ik-faq-block__tools button').forEach((button) => {
      button.addEventListener('click', () => {
        const open = button.dataset.act === 'open';
        items.forEach((item) => { item.open = open; });
      });
    });
  });
})();
