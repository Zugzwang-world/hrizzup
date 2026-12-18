(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-leafy-green-single-column').forEach((root) => {
    /* Random page: picks from data-ik-pages (a | separated list) */
    const pages = (root.getAttribute('data-ik-pages') || '')
      .split('|').map((s) => s.trim()).filter(Boolean);
    const btn = root.querySelector('.ik-leafy-green-single-column__random');
    const out = root.querySelector('.ik-leafy-green-single-column__random-out');
    let last = -1;
    if (btn && out && pages.length) {
      btn.addEventListener('click', () => {
        let i = Math.floor(Math.random() * pages.length);
        if (pages.length > 1 && i === last) i = (i + 1) % pages.length;
        last = i;
        out.textContent = 'The compass spun and landed on ' + pages[i] + '.';
      });
    }

    /* Older updates toggle */
    const more = root.querySelector('.ik-leafy-green-single-column__more');
    const older = root.querySelector('.ik-leafy-green-single-column__older');
    if (more && older) {
      more.addEventListener('click', () => {
        const open = more.getAttribute('aria-expanded') === 'true';
        more.setAttribute('aria-expanded', String(!open));
        older.hidden = open;
        more.textContent = open ? 'Show older updates' : 'Hide older updates';
      });
    }

    /* Back to top / back to menu: scroll gently, then move focus there */
    root.querySelectorAll('[data-ik-jump]').forEach((link) => {
      link.addEventListener('click', (event) => {
        const target = root.querySelector(link.getAttribute('data-ik-jump')) ||
          (root.matches(link.getAttribute('data-ik-jump')) ? root : null);
        if (!target) return;
        event.preventDefault();
        target.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' });
        const focusable = target.querySelector('.ik-leafy-green-single-column__title') || target.querySelector('a');
        if (focusable) focusable.focus({ preventScroll: true });
      });
    });
  });
})();
