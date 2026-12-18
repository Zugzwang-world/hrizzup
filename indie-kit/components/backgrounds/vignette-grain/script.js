(() => {
  'use strict';

  document.querySelectorAll('.ik-vignette-grain').forEach((root) => {
    const set = (name, raw, fallback) => {
      const n = parseFloat(raw);
      const pct = Number.isNaN(n) ? fallback : Math.min(100, Math.max(0, n));
      root.style.setProperty(name, String(pct / 100));
    };

    set('--ik-grain', root.dataset.ikGrain, 55);
    set('--ik-vig', root.dataset.ikVignette, 70);

    root.querySelectorAll('input[data-ik-control]').forEach((input) => {
      const name = input.dataset.ikControl === 'grain' ? '--ik-grain' : '--ik-vig';
      const initial = input.dataset.ikControl === 'grain' ? root.dataset.ikGrain : root.dataset.ikVignette;
      if (initial !== undefined) input.value = initial;
      input.addEventListener('input', () => set(name, input.value, 50));
    });
  });
})();
