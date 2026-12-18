(() => {
  'use strict';
  const KEY = 'ik:whoops-made-you-look';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const asides = [
    '(nothing happens. you can go now.)',
    '(still nothing. very thorough nothing.)',
    '(you again? the nothing misses you.)',
    '(okay, that is four. you good?)',
    '(this is now a hobby for you.)'
  ];

  document.querySelectorAll('.ik-whoops-made-you-look').forEach((root) => {
    const door = root.querySelector('.ik-whoops-made-you-look__door');
    const aside = root.querySelector('.ik-whoops-made-you-look__aside');
    const n = root.querySelector('.ik-whoops-made-you-look__n');
    const pupils = root.querySelectorAll('.ik-whoops-made-you-look__pupil');
    if (!door) return;
    let looks = 0;
    try {
      const saved = parseInt(localStorage.getItem(KEY), 10);
      if (!Number.isNaN(saved)) looks = saved;
    } catch (err) { /* works without storage */ }
    if (n) n.textContent = String(looks);

    door.addEventListener('click', () => {
      const open = door.getAttribute('aria-expanded') === 'true';
      door.setAttribute('aria-expanded', String(!open));
      if (!open) {
        looks += 1;
        if (n) n.textContent = String(looks);
        if (aside) aside.textContent = asides[Math.min(looks - 1, asides.length - 1)];
        try { localStorage.setItem(KEY, String(looks)); } catch (err) { /* ignore */ }
      }
    });

    // The eyes in the dark follow the pointer, a little.
    if (!reduce.matches) {
      document.addEventListener('pointermove', (e) => {
        if (door.getAttribute('aria-expanded') !== 'true') return;
        pupils.forEach((p) => {
          const b = p.parentElement.getBoundingClientRect();
          const dx = e.clientX - (b.left + b.width / 2);
          const dy = e.clientY - (b.top + b.height / 2);
          const d = Math.hypot(dx, dy) || 1;
          const k = Math.min(1, d / 120);
          p.style.setProperty('--ik-px', (dx / d) * 8 * k + 'px');
          p.style.setProperty('--ik-py', (dy / d) * 10 * k + 'px');
        });
      });
    }
  });
})();
