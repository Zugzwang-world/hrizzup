(() => {
  'use strict';
  // Demo only: the pause switch. The travelling itself is pure CSS.
  const toggle = document.querySelector('[data-ik-pause]');
  if (!toggle) return;
  toggle.addEventListener('change', () => {
    document.querySelectorAll('.ik-path-follow').forEach((el) => {
      if (toggle.checked) el.setAttribute('data-ik-paused', '');
      else el.removeAttribute('data-ik-paused');
    });
  });
})();
