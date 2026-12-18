(() => {
  'use strict';
  // Demo only: the "Pause ants" switch freezes every selection outline.
  const roots = document.querySelectorAll('.ik-marching-ants-selection');
  const pause = document.querySelector('.ik-demo__pause');
  if (!pause || !roots.length) return;
  pause.addEventListener('click', () => {
    const on = pause.getAttribute('aria-pressed') !== 'true';
    pause.setAttribute('aria-pressed', String(on));
    pause.textContent = on ? 'Resume ants' : 'Pause ants';
    roots.forEach((root) => {
      if (on) root.setAttribute('data-ik-paused', '');
      else root.removeAttribute('data-ik-paused');
    });
  });
})();
