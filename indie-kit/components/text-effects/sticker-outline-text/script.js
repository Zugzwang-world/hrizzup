(() => {
  'use strict';

  document.querySelectorAll('.ik-sticker-outline-text').forEach((root) => {
    const stickers = [...root.querySelectorAll('.ik-sticker-outline-text__sticker')];

    // Each sticker starts at its data-ik-tilt degrees.
    stickers.forEach((s) => {
      s.style.setProperty('--ik-tilt', (parseFloat(s.dataset.ikTilt) || 0) + 'deg');
    });

    // A fresh angle between -9 and 9 degrees, never close to the old one.
    const restick = (s) => {
      const old = parseFloat(s.dataset.ikTilt) || 0;
      let next = old;
      while (Math.abs(next - old) < 4) next = Math.round((Math.random() * 18 - 9) * 10) / 10;
      s.dataset.ikTilt = String(next);
      s.style.setProperty('--ik-tilt', next + 'deg');
    };

    stickers.forEach((s) => s.addEventListener('click', () => restick(s)));
    const shuffle = root.querySelector('.ik-sticker-outline-text__shuffle');
    if (shuffle) shuffle.addEventListener('click', () => stickers.forEach(restick));
  });
})();
