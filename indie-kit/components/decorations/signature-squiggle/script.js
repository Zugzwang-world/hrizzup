(() => {
  'use strict';

  document.querySelectorAll('.ik-signature-squiggle').forEach((root) => {
    const form = root.querySelector('form');
    const again = root.querySelector('[data-ik-again]');
    if (!form) return;

    const sign = () => {
      root.classList.remove('ik-signature-squiggle--signing');
      void root.offsetWidth; // restart the drawing
      root.classList.add('ik-signature-squiggle--signing');
    };

    form.addEventListener('change', (event) => {
      if (event.target.name === 'sig') root.dataset.ikSig = event.target.value;
      if (event.target.name === 'ink') root.dataset.ikInk = event.target.value;
      sign();
    });
    if (again) again.addEventListener('click', sign);
    sign();
  });
})();
