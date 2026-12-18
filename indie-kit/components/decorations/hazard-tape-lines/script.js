(() => {
  'use strict';
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-hazard-tape-lines').forEach((root) => {
    const btn = root.querySelector('.ik-hazard-tape-lines__pause');
    if (!btn) return;
    const set = (paused) => {
      root.classList.toggle('is-paused', paused);
      btn.setAttribute('aria-pressed', String(paused));
      btn.textContent = paused ? 'Run the tape' : 'Pause the tape';
    };
    btn.addEventListener('click', () => set(!root.classList.contains('is-paused')));
    if (calm.matches) set(true);
  });
})();
