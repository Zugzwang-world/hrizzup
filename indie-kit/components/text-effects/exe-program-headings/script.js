(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-exe-program-headings').forEach((root) => {
    const meta = root.querySelector('.ik-exe-program-headings__bar-meta');
    const progs = Array.from(root.querySelectorAll('.ik-exe-program-headings__prog'));
    const timers = new Map();

    function running() {
      const n = progs.filter((p) => p.querySelector('.ik-exe-program-headings__btn').getAttribute('aria-expanded') === 'true').length;
      meta.textContent = progs.length + ' object(s) \u00b7 ' + n + ' running';
    }

    progs.forEach((p) => {
      const btn = p.querySelector('.ik-exe-program-headings__btn');
      const load = p.querySelector('.ik-exe-program-headings__load');
      const body = p.querySelector('.ik-exe-program-headings__body');
      const ms = reduce.matches ? 0 : parseInt(p.dataset.runTime, 10) || 1000;
      btn.addEventListener('click', () => {
        const open = btn.getAttribute('aria-expanded') === 'true';
        clearTimeout(timers.get(p));
        if (open || !load.hidden) {
          btn.setAttribute('aria-expanded', 'false');
          load.hidden = true; load.classList.remove('is-running'); body.hidden = true;
        } else {
          btn.setAttribute('aria-expanded', 'true');
          body.hidden = true;
          if (ms === 0) { body.hidden = false; }
          else {
            load.hidden = false; load.style.setProperty('--ik-run', ms + 'ms');
            void load.offsetWidth; load.classList.add('is-running');
            timers.set(p, setTimeout(() => { load.hidden = true; load.classList.remove('is-running'); body.hidden = false; }, ms));
          }
        }
        running();
      });
    });
    running();
  });
})();
