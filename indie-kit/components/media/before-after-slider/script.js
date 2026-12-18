(() => {
  'use strict';
  const P = 'ik-before-after-slider';

  document.querySelectorAll('.' + P).forEach((root) => {
    const range = root.querySelector('.' + P + '__range');
    if (!range) return;

    // The native range input does the dragging and the keyboard work; we only mirror its value.
    const apply = () => {
      root.style.setProperty('--ik-pos', range.value + '%');
      const v = Number(range.value);
      range.setAttribute('aria-valuetext', v <= 5 ? 'all after' : v >= 95 ? 'all before' : v + ' percent before');
    };

    const start = parseInt(root.dataset.ikStart, 10);
    if (!Number.isNaN(start)) range.value = String(Math.max(0, Math.min(100, start)));
    range.addEventListener('input', apply);
    apply();
  });
})();
