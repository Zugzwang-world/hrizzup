(() => {
  'use strict';
  // Demo-only: the Pause switch freezes every loop by flipping --ik-play on each root.
  // The motion itself is pure CSS and needs no script.
  const roots = document.querySelectorAll('.ik-bounce-squash-loop');
  document.querySelectorAll('[data-ik-pause]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const paused = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', String(paused));
      btn.textContent = paused ? '\u25B6 Play' : '\u23F8 Pause';
      roots.forEach((root) => root.style.setProperty('--ik-play', paused ? 'paused' : 'running'));
    });
  });
})();
