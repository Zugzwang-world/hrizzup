(() => {
  'use strict';

  document.querySelectorAll('.ik-range-slider-retro').forEach((root) => {
    const input = root.querySelector('.ik-range-slider-retro__input');
    const out = root.querySelector('.ik-range-slider-retro__out');
    if (!input) return;
    const unit = root.dataset.ikUnit || '';

    // Keep the lit part of the LED groove and the readout in step with the thumb.
    const update = () => {
      const min = Number(input.min) || 0;
      const max = Number(input.max) || 100;
      const pct = ((Number(input.value) - min) / (max - min)) * 100;
      root.style.setProperty('--ik-fill', `${pct}%`);
      if (out) out.textContent = `${input.value}${unit}`;
    };
    input.addEventListener('input', update);
    update();
  });
})();
