(() => {
  'use strict';

  const PREFIX = 'ik-chrome-metal-text--';

  document.querySelectorAll('.ik-chrome-metal-text').forEach((root) => {
    const buttons = [...root.querySelectorAll('[data-ik-metal]')];
    if (!buttons.length) return;

    const choose = (metal) => {
      ['gold', 'copper', 'ice'].forEach((name) => root.classList.remove(PREFIX + name));
      if (metal) root.classList.add(PREFIX + metal);
      buttons.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.dataset.ikMetal === metal));
      });
    };

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => choose(btn.dataset.ikMetal));
    });
  });
})();
