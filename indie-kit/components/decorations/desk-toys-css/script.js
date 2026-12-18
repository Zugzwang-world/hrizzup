(() => {
  'use strict';
  const LABELS = {
    lamp: ['Lava lamp: on', 'Lava lamp: off'],
    candle: ['Candle: lit', 'Candle: out'],
    ball: ['Disco ball: spinning', 'Disco ball: parked'],
  };

  document.querySelectorAll('.ik-desk-toys-css').forEach((root) => {
    root.querySelectorAll('[data-ik-toy]').forEach((toy) => {
      const button = toy.querySelector('button');
      const labels = LABELS[toy.dataset.ikToy];
      if (!button || !labels) return;
      button.addEventListener('click', () => {
        const on = toy.dataset.ikOn !== 'true';
        toy.dataset.ikOn = String(on);
        button.setAttribute('aria-pressed', String(on));
        button.textContent = on ? labels[0] : labels[1];
      });
    });
  });
})();
