(() => {
  'use strict';
  // Demo-only: the Pause switch freezes every loop by flipping --ik-play on each root.
  // The motion itself is pure CSS and needs no script.
  const roots = document.querySelectorAll('.ik-sprite-steps-walk');
  document.querySelectorAll('[data-ik-pause]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const paused = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', String(paused));
      btn.textContent = paused ? '\u25B6 Play' : '\u23F8 Pause';
      const state = paused ? 'paused' : 'running';
      roots.forEach((root) => root.style.setProperty('--ik-play', state));
      document.querySelectorAll('.ik-demo__ground').forEach((g) => g.style.setProperty('--ik-play', state));
    });
  });
})();
