(() => {
  'use strict';

  const R = 'ik-candy-pill-navbar-locked';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const FALLBACK = ['Locked for now. Come back soon!'];

  document.querySelectorAll('.ik-candy-pill-navbar-locked').forEach((root) => {
    const lines = (root.dataset.ikLines || '').split('|').map((s) => s.trim()).filter(Boolean);
    const say = lines.length ? lines : FALLBACK;
    const msg = root.querySelector('.' + R + '__msg');
    let knocks = 0;

    root.querySelectorAll('.' + R + '__locked').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (msg) msg.textContent = say[knocks % say.length];
        knocks += 1;
        if (reduce.matches) return;
        btn.classList.remove(R + '__locked--shake');
        void btn.offsetWidth;
        btn.classList.add(R + '__locked--shake');
      });
      btn.addEventListener('animationend', () => btn.classList.remove(R + '__locked--shake'));
    });
  });
})();
