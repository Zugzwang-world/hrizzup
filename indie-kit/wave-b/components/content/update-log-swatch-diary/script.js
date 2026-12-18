(() => {
  'use strict';

  document.querySelectorAll('.ik-update-log-swatch-diary').forEach((root) => {
    const buttons = Array.from(root.querySelectorAll('[data-ik-look]'));
    const status = root.querySelector('.ik-update-log-swatch-diary__status');
    const reset = root.querySelector('.ik-update-log-swatch-diary__reset');
    const looks = buttons.map((b) => b.dataset.ikLook);
    const todayText = status ? status.textContent : '';

    const wear = (look, label) => {
      looks.forEach((l) => root.classList.remove('ik-update-log-swatch-diary--' + l));
      if (look) root.classList.add('ik-update-log-swatch-diary--' + look);
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ikLook === look)));
      if (status) status.textContent = look ? 'Trying on ' + label + '. Nothing is saved.' : todayText;
      if (reset) reset.hidden = !look;
    };

    buttons.forEach((b) => {
      b.addEventListener('click', () => {
        const on = b.getAttribute('aria-pressed') === 'true';
        wear(on ? '' : b.dataset.ikLook, b.dataset.ikLabel || b.dataset.ikLook);
      });
    });

    if (reset) reset.addEventListener('click', () => wear('', ''));
  });
})();
