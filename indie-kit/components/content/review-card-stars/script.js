(() => {
  'use strict';
  const KEY = 'ik:review-card-stars';
  const WORDS = ['', 'avoid', 'meh', 'fine', 'good', 'wonderful'];

  document.querySelectorAll('.ik-review-card-stars').forEach((root, index) => {
    const inputs = [...root.querySelectorAll('.ik-review-card-stars__pick input')];
    const readout = root.querySelector('.ik-review-card-stars__readout');
    const clear = root.querySelector('.ik-review-card-stars__clear');
    if (!inputs.length || !readout) return;
    const store = `${KEY}:${index}`;

    const paint = (value) => {
      readout.textContent = value ? `you gave it ${value} of ${inputs.length}: ${WORDS[value] || ''}` : 'not rated yet';
    };

    try {
      const saved = parseInt(localStorage.getItem(store), 10);
      const match = inputs.find((input) => Number(input.value) === saved);
      if (match) { match.checked = true; paint(saved); }
    } catch (err) { /* private mode: fine */ }

    inputs.forEach((input) => input.addEventListener('change', () => {
      const value = Number(input.value);
      paint(value);
      try { localStorage.setItem(store, String(value)); } catch (err) { /* ignore */ }
    }));

    if (clear) {
      clear.addEventListener('click', () => {
        inputs.forEach((input) => { input.checked = false; });
        paint(0);
        try { localStorage.removeItem(store); } catch (err) { /* ignore */ }
      });
    }
  });
})();
