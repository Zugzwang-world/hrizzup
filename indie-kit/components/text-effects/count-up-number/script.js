(() => {
  'use strict';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-count-up-number').forEach((root) => {
    const duration = Math.max(300, parseInt(root.dataset.ikDuration, 10) || 2000);
    const values = [...root.querySelectorAll('[data-ik-to]')];
    const replay = root.querySelector('.ik-count-up-number__replay');
    let raf = 0;

    const format = (el, n) => el.textContent = n.toLocaleString('en-US', {
      minimumFractionDigits: parseInt(el.dataset.ikDecimals, 10) || 0,
      maximumFractionDigits: parseInt(el.dataset.ikDecimals, 10) || 0,
    });
    const finish = () => values.forEach((el) => format(el, parseFloat(el.dataset.ikTo) || 0));

    // Ease-out cubic, so the numbers rush up and then slow to a stop.
    const run = () => {
      window.cancelAnimationFrame(raf);
      if (reduce) { finish(); return; }
      const t0 = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - t0) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        values.forEach((el) => format(el, (parseFloat(el.dataset.ikTo) || 0) * eased));
        if (p < 1) {
          raf = window.requestAnimationFrame(tick);
        } else {
          values.forEach((el) => {
            const card = el.closest('.ik-count-up-number__card');
            if (!card) return;
            card.classList.remove('ik-count-up-number__card--pop');
            void card.offsetWidth;
            card.classList.add('ik-count-up-number__card--pop');
          });
        }
      };
      raf = window.requestAnimationFrame(tick);
    };

    // Leave the real numbers in the HTML; only start counting once the block is seen.
    if ('IntersectionObserver' in window && !reduce) {
      values.forEach((el) => format(el, 0));
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) { io.disconnect(); run(); }
      }, { threshold: 0.35 });
      io.observe(root);
    } else {
      finish();
    }
    if (replay) replay.addEventListener('click', run);
  });
})();
