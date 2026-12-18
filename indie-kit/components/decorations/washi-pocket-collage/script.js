(() => {
  'use strict';
  const KEY = 'ik:washi-pocket-collage';
  const PATTERNS = ['striped', 'dotted', 'gingham', 'pinstripe', 'starry'];

  document.querySelectorAll('.ik-washi-pocket-collage').forEach((root) => {
    const tapes = [...root.querySelectorAll('.ik-washi-pocket-collage__tape')];
    const stickers = [...root.querySelectorAll('.ik-washi-pocket-collage__sticker')];
    const reset = root.querySelector('.ik-washi-pocket-collage__reset');

    const label = (tape) => {
      const n = Number(tape.dataset.pattern);
      tape.setAttribute('aria-label', `Washi tape, ${PATTERNS[n]}. Press to change the pattern.`);
    };

    // remembered tape patterns, if storage is allowed
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (Array.isArray(saved)) {
        tapes.forEach((t, i) => {
          if (Number.isInteger(saved[i]) && saved[i] >= 0 && saved[i] < PATTERNS.length) t.dataset.pattern = String(saved[i]);
          label(t);
        });
      }
    } catch (err) { /* storage unavailable: fine */ }

    const save = () => {
      try { localStorage.setItem(KEY, JSON.stringify(tapes.map((t) => Number(t.dataset.pattern)))); } catch (err) { /* ignore */ }
    };

    tapes.forEach((tape) => {
      tape.addEventListener('click', () => {
        tape.dataset.pattern = String((Number(tape.dataset.pattern) + 1) % PATTERNS.length);
        label(tape);
        save();
      });
    });

    stickers.forEach((s) => {
      s.addEventListener('click', () => {
        s.setAttribute('aria-pressed', s.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      });
    });
    if (reset) {
      reset.addEventListener('click', () => stickers.forEach((s) => s.setAttribute('aria-pressed', 'false')));
    }
  });
})();
