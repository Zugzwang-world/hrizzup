(() => {
  'use strict';

  document.querySelectorAll('.ik-lcd-handheld-banner').forEach((root) => {
    const power = root.querySelector('.ik-lcd-handheld-banner__power');
    const boot = root.querySelector('.ik-lcd-handheld-banner__boot');
    if (!power) return;

    if (root.dataset.ikStart === 'off') {
      root.classList.add('ik-lcd-handheld-banner--off');
      power.setAttribute('aria-pressed', 'false');
    }

    power.addEventListener('click', () => {
      const on = power.getAttribute('aria-pressed') === 'true';
      power.setAttribute('aria-pressed', String(!on));
      root.classList.toggle('ik-lcd-handheld-banner--off', on);
      // replay the boot drop when switched back on (CSS skips it under prefers-reduced-motion)
      if (!on && boot) {
        boot.style.animation = 'none';
        void boot.offsetWidth;
        boot.style.animation = '';
      }
    });
  });
})();
