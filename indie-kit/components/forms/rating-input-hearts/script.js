(() => {
  'use strict';
  const KEY = 'ik:rating-input-hearts';
  const WORDS = ['', 'oh no, burnt the milk', 'meh, needs more marshmallow', 'cosy enough!', 'lovely, I will make it again', 'swoon! best cocoa ever'];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-rating-input-hearts').forEach((root) => {
    const inputs = [...root.querySelectorAll('.ik-rating-input-hearts__input')];
    const caption = root.querySelector('.ik-rating-input-hearts__caption');
    const avg = root.querySelector('.ik-rating-input-hearts__avg');
    const countEl = root.querySelector('.ik-rating-input-hearts__count');
    const clear = root.querySelector('.ik-rating-input-hearts__clear');
    const name = root.dataset.ikName || 'rating';
    const store = `${KEY}:${name}`;
    const baseAvg = parseFloat(avg ? avg.textContent : '0') || 0;
    const baseCount = parseInt(countEl ? countEl.textContent : '0', 10) || 0;

    const show = (value) => {
      if (caption) caption.textContent = value ? `${value} of ${inputs.length}: ${WORDS[value] || 'thank you!'}` : 'Tap a heart to rate.';
      if (avg && countEl) {
        const total = baseAvg * baseCount + value;
        const n = baseCount + (value ? 1 : 0);
        avg.textContent = (total / n).toFixed(1);
        countEl.textContent = String(n);
      }
    };

    const save = (value) => {
      try { if (value) localStorage.setItem(store, String(value)); else localStorage.removeItem(store); } catch (err) { /* private mode: fine */ }
    };

    inputs.forEach((input) => {
      input.addEventListener('change', () => {
        const value = parseInt(input.value, 10);
        show(value);
        save(value);
        const heart = input.nextElementSibling;
        if (heart && !reduced.matches) {
          heart.classList.remove('is-popped');
          void heart.offsetWidth;
          heart.classList.add('is-popped');
        }
      });
    });

    if (clear) {
      clear.addEventListener('click', () => {
        inputs.forEach((i) => { i.checked = false; });
        show(0);
        save(0);
      });
    }

    try {
      const saved = parseInt(localStorage.getItem(store), 10);
      const found = inputs.find((i) => parseInt(i.value, 10) === saved);
      if (found) { found.checked = true; show(saved); }
    } catch (err) { /* ignore */ }
  });
})();
