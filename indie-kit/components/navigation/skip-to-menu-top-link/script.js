(() => {
  'use strict';
  // Demo helper only: the skip link itself is plain HTML and works without this.
  document.querySelectorAll('.ik-skip-to-menu-top-link').forEach((root) => {
    const skip = root.querySelector('.ik-skip-to-menu-top-link__skip');
    const trigger = root.querySelector('.ik-skip-to-menu-top-link__try');
    if (!skip || !trigger) return;
    trigger.addEventListener('click', () => skip.focus());

    // Make the jump land on the menu even where the browser would only scroll.
    skip.addEventListener('click', (event) => {
      const target = root.querySelector(skip.getAttribute('href'));
      if (!target) return;
      event.preventDefault();
      target.focus();
    });
  });
})();
