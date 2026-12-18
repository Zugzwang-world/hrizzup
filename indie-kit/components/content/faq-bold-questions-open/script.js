(() => {
  'use strict';
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-faq-bold-questions-open').forEach((root) => {
    root.querySelectorAll('[data-ik-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = root.querySelector(`[data-ik-id="${btn.dataset.ikJump}"]`);
        if (!item) return;
        const q = item.querySelector('.ik-faq-bold-questions-open__q');
        item.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'nearest' });
        if (q) q.focus({ preventScroll: true });
        item.classList.remove('is-hit');
        void item.offsetWidth;
        item.classList.add('is-hit');
        setTimeout(() => item.classList.remove('is-hit'), 1300);
      });
    });
  });
})();
