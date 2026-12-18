(() => {
  'use strict';
  document.querySelectorAll('.ik-lowercase-notice-two-door-intro').forEach((root) => {
    const btn = root.querySelector('.ik-lowercase-notice-two-door-intro__why');
    const text = root.querySelector('.ik-lowercase-notice-two-door-intro__whytext');
    if (!btn || !text) return;
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      text.hidden = open;
    });
  });
})();
