(() => {
  'use strict';

  // Toolbar-style buttons marked data-ik-toggle stay pushed in until clicked again.
  document.querySelectorAll('.ik-buttons-bevel-set').forEach((btn) => {
    if (!btn.hasAttribute('data-ik-toggle')) return;
    btn.addEventListener('click', () => {
      const on = btn.getAttribute('aria-pressed') === 'true';
      btn.setAttribute('aria-pressed', on ? 'false' : 'true');
    });
  });
})();
