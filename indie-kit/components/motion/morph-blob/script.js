(() => {
  'use strict';
  // Demo only: the "hold still" switch. The morph itself is pure CSS.
  const toggle = document.querySelector('[data-ik-pause]');
  if (!toggle) return;
  toggle.addEventListener('change', () => {
    document.querySelectorAll('.ik-morph-blob').forEach((el) => {
      if (toggle.checked) el.setAttribute('data-ik-paused', '');
      else el.removeAttribute('data-ik-paused');
    });
  });
})();
