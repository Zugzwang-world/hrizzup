(() => {
  'use strict';

  document.querySelectorAll('.ik-spinners-loaders-set').forEach((root) => {
    const btn = root.querySelector('.ik-spinners-loaders-set__pause');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const paused = root.classList.toggle('is-paused');
      btn.setAttribute('aria-pressed', paused ? 'true' : 'false');
      btn.textContent = paused ? 'play' : 'pause';
    });
  });
})();
