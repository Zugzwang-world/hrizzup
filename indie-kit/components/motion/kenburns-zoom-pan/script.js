(() => {
  'use strict';
  // Demo only: the "Pause the drift" switch freezes every picture.
  const roots = document.querySelectorAll('.ik-kenburns-zoom-pan');
  const pause = document.querySelector('.ik-demo__pause');
  if (!pause || !roots.length) return;
  pause.addEventListener('click', () => {
    const on = pause.getAttribute('aria-pressed') !== 'true';
    pause.setAttribute('aria-pressed', String(on));
    pause.textContent = on ? 'Resume the drift' : 'Pause the drift';
    roots.forEach((root) => {
      if (on) root.setAttribute('data-ik-paused', '');
      else root.removeAttribute('data-ik-paused');
    });
  });
})();
