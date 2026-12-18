(() => {
  'use strict';

  const SLUG = 'ik-bare-logo-gate-splash';
  const STORE = 'ik:bare-logo-gate-splash:count';

  const readCount = () => {
    try {
      const n = parseInt(window.localStorage.getItem(STORE), 10);
      return Number.isFinite(n) && n > 0 ? n : 0;
    } catch (err) {
      return 0;
    }
  };

  const writeCount = (n) => {
    try {
      window.localStorage.setItem(STORE, String(n));
    } catch (err) {
      /* storage blocked: the count just lives for this page view */
    }
  };

  const reduceMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.' + SLUG).forEach((root) => {
    const logo = root.querySelector('.' + SLUG + '__logo');
    const inside = root.querySelector('.' + SLUG + '__entered');
    const title = root.querySelector('.' + SLUG + '__entered-title');
    const count = root.querySelector('.' + SLUG + '__count');
    const off = root.querySelector('.' + SLUG + '__off');
    if (!logo) return;

    const bootMs = Math.max(0, parseInt(root.getAttribute('data-ik-boot-ms'), 10) || 900);
    let memory = readCount();
    let timer = 0;

    logo.addEventListener('click', (event) => {
      const target = logo.getAttribute('href') || '#';
      const isDemo = target === '#' || target === '';
      event.preventDefault();
      window.clearTimeout(timer);

      memory += 1;
      writeCount(memory);
      if (count) count.textContent = String(memory);
      root.classList.add(SLUG + '--on');

      const wait = reduceMotion() ? 0 : bootMs;
      timer = window.setTimeout(() => {
        if (!isDemo) {
          window.location.assign(target);
          return;
        }
        if (inside) {
          inside.hidden = false;
          if (title) title.focus();
        }
      }, wait);
    });

    if (off) {
      off.addEventListener('click', () => {
        window.clearTimeout(timer);
        root.classList.remove(SLUG + '--on');
        if (inside) inside.hidden = true;
        logo.focus();
      });
    }
  });
})();
