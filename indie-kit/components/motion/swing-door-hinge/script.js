(() => {
  'use strict';
  // Demo only: the "keep the door shut" switch. The swinging itself is pure CSS.
  const toggle = document.querySelector('[data-ik-pause]');
  if (!toggle) return;
  toggle.addEventListener('change', () => {
    document.querySelectorAll('.ik-swing-door-hinge').forEach((el) => {
      if (toggle.checked) el.setAttribute('data-ik-paused', '');
      else el.removeAttribute('data-ik-paused');
    });
  });
})();
