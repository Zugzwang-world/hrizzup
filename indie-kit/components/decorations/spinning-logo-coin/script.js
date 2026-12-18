(() => {
  'use strict';

  document.querySelectorAll('.ik-spinning-logo-coin').forEach((root) => {
    const spinBtn = root.querySelector('[data-ik-action="spin"]');
    const flipBtn = root.querySelector('[data-ik-action="flip"]');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    root.dataset.ikSpin = reduced ? 'off' : 'on';
    root.dataset.ikSide = 'front';

    const showSpin = () => {
      const on = root.dataset.ikSpin === 'on';
      if (spinBtn) {
        spinBtn.setAttribute('aria-pressed', String(on));
        spinBtn.textContent = on ? 'Spin: on' : 'Spin: off';
      }
    };
    if (spinBtn) {
      spinBtn.addEventListener('click', () => {
        root.dataset.ikSpin = root.dataset.ikSpin === 'on' ? 'off' : 'on';
        showSpin();
      });
    }
    if (flipBtn) {
      flipBtn.addEventListener('click', () => {
        root.dataset.ikSide = root.dataset.ikSide === 'front' ? 'back' : 'front';
      });
    }
    showSpin();
  });
})();
