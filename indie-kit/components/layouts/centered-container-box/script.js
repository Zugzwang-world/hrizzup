(() => {
  'use strict';
  const KEY = 'ik:centered-container-box';

  document.querySelectorAll('.ik-centered-container-box').forEach((root) => {
    const out = root.querySelector('[data-ik-mood-text]');
    const buttons = [...root.querySelectorAll('[data-ik-mood]')];
    if (!out || !buttons.length) return;

    const show = (mood) => {
      out.textContent = mood;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ikMood === mood)));
    };

    try {
      const saved = localStorage.getItem(KEY);
      if (saved && buttons.some((b) => b.dataset.ikMood === saved)) show(saved);
      else show(out.textContent);
    } catch (err) {
      show(out.textContent);
    }

    buttons.forEach((b) => b.addEventListener('click', () => {
      show(b.dataset.ikMood);
      try { localStorage.setItem(KEY, b.dataset.ikMood); } catch (err) { /* private mode */ }
    }));
  });
})();
