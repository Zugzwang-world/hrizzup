(() => {
  'use strict';

  document.querySelectorAll('.ik-circular-text-rotating').forEach((root) => {
    const btn = root.querySelector('.ik-circular-text-rotating__pause');
    if (!btn) return;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const set = (paused) => {
      root.classList.toggle('ik-circular-text-rotating--paused', paused);
      btn.setAttribute('aria-pressed', String(paused));
      btn.textContent = paused ? 'Resume spinning' : 'Pause spinning';
    };
    // Visitors who asked for less motion get the badges standing still; the button can start them.
    if (reduce) {
      root.querySelectorAll('.ik-circular-text-rotating__spin, .ik-circular-text-rotating__face').forEach((el) => {
        el.style.animation = 'none';
      });
      btn.hidden = true;
      return;
    }
    btn.addEventListener('click', () => set(btn.getAttribute('aria-pressed') !== 'true'));
  });
})();
