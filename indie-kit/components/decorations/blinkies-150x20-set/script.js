(() => {
  'use strict';

  const blinkies = [...document.querySelectorAll('.ik-blinkies-150x20-set')];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-blinkies-150x20-set__pause').forEach((btn) => {
    const apply = (paused) => {
      btn.setAttribute('aria-pressed', String(paused));
      btn.textContent = paused ? 'start the blinking' : 'pause the blinking';
      blinkies.forEach((b) => b.classList.toggle('is-paused', paused));
    };
    apply(reduce);
    btn.addEventListener('click', () => apply(btn.getAttribute('aria-pressed') !== 'true'));
  });
})();
