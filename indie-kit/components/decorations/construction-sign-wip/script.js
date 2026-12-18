(() => {
  'use strict';
  const KEY = 'ik:construction-sign-wip';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-construction-sign-wip').forEach((root, idx) => {
    const mole = root.querySelector('.ik-construction-sign-wip__mole');
    const fill = root.querySelector('.ik-construction-sign-wip__fill');
    const meter = root.querySelector('.ik-construction-sign-wip__meter');
    const pct = root.querySelector('.ik-construction-sign-wip__pct');
    if (!mole || !fill || !meter) return;

    const start = Math.min(100, Math.max(0, parseInt(root.dataset.ikProgress, 10) || 0));
    let value = start;
    try {
      const saved = parseInt(localStorage.getItem(KEY + ':' + idx), 10);
      if (!Number.isNaN(saved)) value = Math.min(100, Math.max(0, saved));
    } catch (err) { /* storage unavailable */ }

    const show = () => {
      fill.style.setProperty('--ik-pct', value + '%');
      meter.setAttribute('aria-valuenow', String(value));
      if (pct) pct.textContent = value + '%';
      try { localStorage.setItem(KEY + ':' + idx, String(value)); } catch (err) { /* ignore */ }
    };
    show();

    let timer = 0;
    mole.addEventListener('click', () => {
      // At the top the foreman cheekily starts over from the data-ik-progress value.
      value = value >= 100 ? start : Math.min(100, value + 1 + Math.floor(Math.random() * 3));
      show();
      if (reduce.matches) return;
      mole.classList.remove('is-hammering');
      void mole.offsetWidth;
      mole.classList.add('is-hammering');
      window.clearTimeout(timer);
      timer = window.setTimeout(() => mole.classList.remove('is-hammering'), 1000);
    });
  });
})();
