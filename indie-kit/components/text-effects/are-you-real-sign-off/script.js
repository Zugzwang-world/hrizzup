(() => {
  'use strict';

  document.querySelectorAll('.ik-are-you-real-sign-off').forEach((root) => {
    const again = root.querySelector('[data-ik-again]');
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const gap = parseInt(root.dataset.ikDelay, 10) || 1400;
    const timers = [];
    const later = (fn, ms) => timers.push(window.setTimeout(fn, ms));

    // The first line fades in, a pause, then the second line, then the translation.
    const run = (replay) => {
      timers.splice(0).forEach((t) => window.clearTimeout(t));
      root.classList.remove('is-first', 'is-second', 'is-done', 'is-replay');
      root.classList.add('is-ready');
      if (replay === true) root.classList.add('is-replay');
      void root.offsetWidth; // restart the animations
      if (reduced) {
        root.classList.add('is-first', 'is-second', 'is-done');
        return;
      }
      // First visit: the question is already there, so only the answer arrives.
      const raw = getComputedStyle(root).getPropertyValue('--ik-reveal-time').trim();
      const reveal = (parseFloat(raw) * (/ms$/.test(raw) ? 1 : 1000)) || 1100;
      const lead = replay === true ? 300 + reveal + gap : gap;
      later(() => root.classList.add('is-first'), 300);
      later(() => root.classList.add('is-second'), lead);
      later(() => root.classList.add('is-done'), lead + reveal + 400);
    };

    // Only start when the sign-off scrolls into view, like finishing the page.
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) { io.disconnect(); run(false); }
      }, { threshold: 0.4 });
      io.observe(root);
    } else {
      run(false);
    }
    if (again) again.addEventListener('click', () => run(true));
  });
})();
