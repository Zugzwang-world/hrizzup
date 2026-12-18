(() => {
  'use strict';

  document.querySelectorAll('.ik-cafe-menu-icon-bullets').forEach((root) => {
    const tray = root.querySelector('.ik-cafe-menu-icon-bullets__tray');
    const update = () => {
      const on = root.querySelectorAll('.ik-cafe-menu-icon-bullets__item[aria-pressed="true"]');
      let cents = 0;
      on.forEach((b) => { cents += Math.round(parseFloat(b.dataset.ikPrice) * 100); });
      tray.textContent = on.length
        ? `tray: ${on.length} thing${on.length === 1 ? '' : 's'}, ${(cents / 100).toFixed(2)} total`
        : 'tap things to fill your tray';
    };
    root.querySelectorAll('.ik-cafe-menu-icon-bullets__item').forEach((b) => {
      b.addEventListener('click', () => {
        b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
        update();
      });
    });
  });
})();
