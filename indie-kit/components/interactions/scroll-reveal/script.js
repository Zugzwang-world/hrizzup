(() => {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-scroll-reveal').forEach((root) => {
    const items = [...root.querySelectorAll('[data-ik-reveal]')];
    // With no observer support, or reduced motion, leave everything visible and still.
    if (!items.length || reduced.matches || typeof IntersectionObserver !== 'function') return;

    root.classList.add('is-armed');
    const io = new IntersectionObserver((entries) => {
      // Stagger items that arrive in the same moment.
      const fresh = entries.filter((e) => e.isIntersecting);
      fresh.forEach((entry, n) => {
        entry.target.style.setProperty('--ik-delay', `${n * 0.12}s`);
        entry.target.classList.add('is-shown');
        io.unobserve(entry.target);
      });
    }, { root, threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
    items.forEach((el) => io.observe(el));
  });
})();
