(() => {
  'use strict';
  const KEY = 'ik:diary-entry';

  document.querySelectorAll('.ik-diary-entry').forEach((root, index) => {
    const buttons = [...root.querySelectorAll('.ik-diary-entry__picker button')];
    const label = root.querySelector('.ik-diary-entry__mood');
    if (!buttons.length || !label) return;
    const store = `${KEY}:${index}`;

    const set = (mood) => {
      root.dataset.mood = mood;
      label.textContent = mood;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mood === mood)));
    };

    try {
      const saved = localStorage.getItem(store);
      if (saved && buttons.some((b) => b.dataset.mood === saved)) set(saved);
    } catch (err) { /* private mode: fine */ }

    buttons.forEach((b) => b.addEventListener('click', () => {
      set(b.dataset.mood);
      try { localStorage.setItem(store, b.dataset.mood); } catch (err) { /* ignore */ }
    }));
  });
})();
