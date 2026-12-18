(() => {
  'use strict';
  document.querySelectorAll('.ik-timeline-vertical').forEach((root) => {
    const toggles = root.querySelectorAll('.ik-timeline-vertical__toggle');
    toggles.forEach((btn) => {
      const body = root.querySelector(`#${btn.getAttribute('aria-controls')}`);
      if (!body) return;
      btn.addEventListener('click', () => {
        const open = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!open));
        body.hidden = open;
      });
    });
    // Open the latest entry so the page never looks empty.
    const last = toggles[toggles.length - 1];
    if (last && root.dataset.ikOpenLast !== 'false') last.click();
  });
})();
