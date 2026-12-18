(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-crt-flanked-title-banner').forEach((root) => {
    const power = root.querySelector('.ik-crt-flanked-title-banner__power');
    if (!power) return;
    power.addEventListener('click', () => {
      const on = root.dataset.ikOn !== 'true';
      root.dataset.ikOn = on ? 'true' : 'false';
      power.setAttribute('aria-pressed', on ? 'true' : 'false');
      root.classList.remove('ik-crt-flanked-title-banner--waking');
      if (on && !reduce.matches) {
        void root.offsetWidth;
        root.classList.add('ik-crt-flanked-title-banner--waking');
      }
    });
  });
})();
