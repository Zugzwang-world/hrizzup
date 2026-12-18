(() => {
  'use strict';

  document.querySelectorAll('.ik-quote-heart-banner').forEach((root) => {
    const quotes = Array.from(root.querySelectorAll('.ik-quote-heart-banner__quote'));
    const next = root.querySelector('.ik-quote-heart-banner__next');
    if (!quotes.length || !next) return;

    const start = parseInt(root.getAttribute('data-ik-start') || '0', 10);
    let index = Number.isFinite(start) && start >= 0 ? start % quotes.length : 0;

    const show = (i) => {
      quotes.forEach((q, n) => { q.hidden = n !== i; });
    };

    show(index);
    if (quotes.length < 2) { next.hidden = true; return; }

    next.addEventListener('click', () => {
      index = (index + 1) % quotes.length;
      show(index);
    });
  });
})();
