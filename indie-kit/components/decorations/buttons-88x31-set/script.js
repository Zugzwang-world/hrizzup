(() => {
  'use strict';

  const buttons = [...document.querySelectorAll('.ik-buttons-88x31-set')];
  const boxes = [...document.querySelectorAll('.ik-buttons-88x31-set__code')];

  // Picking a button shows the snippet a visitor would paste to link to you.
  buttons.forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.preventDefault();
      buttons.forEach((b) => b.classList.toggle('is-picked', b === btn));
      const name = btn.dataset.ikName || btn.textContent.trim();
      const code = '<a href="your-site-address"><img src="' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-') +
        '.gif" width="88" height="31" alt="' + name + '"></a>';
      boxes.forEach((box) => {
        box.value = code;
        box.select();
      });
    });
  });
})();
