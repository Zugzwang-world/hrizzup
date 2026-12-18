(() => {
  'use strict';

  document.querySelectorAll('.ik-blog-latest-post-card').forEach((root) => {
    const btn = root.querySelector('.ik-blog-latest-post-card__more');
    const rest = root.querySelector('.ik-blog-latest-post-card__rest');
    if (!btn || !rest) return;
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', open ? 'false' : 'true');
      rest.hidden = open;
      btn.textContent = open ? 'read more \u2192' : 'read less \u2191';
    });
  });
})();
