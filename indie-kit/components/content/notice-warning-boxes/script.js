(() => {
  'use strict';
  document.querySelectorAll('.ik-notice-warning-boxes').forEach((box) => {
    const btn = box.querySelector('.ik-notice-warning-boxes__close');
    const title = box.querySelector('.ik-notice-warning-boxes__title');
    if (!btn || !title) return;
    const original = title.textContent;
    const label = btn.getAttribute('aria-label') || 'Hide';
    btn.addEventListener('click', () => {
      const hidden = box.classList.toggle('ik-notice-warning-boxes--hidden');
      if (hidden) {
        title.textContent = `Hidden: ${original}`;
        btn.textContent = 'show';
        btn.setAttribute('aria-label', 'Show this notice again');
      } else {
        title.textContent = original;
        btn.textContent = '\u00D7';
        btn.setAttribute('aria-label', label);
      }
      btn.setAttribute('aria-expanded', String(!hidden));
    });
  });
})();
