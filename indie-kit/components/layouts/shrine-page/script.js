(() => {
  'use strict';
  const KEY = 'ik:shrine-page';

  document.querySelectorAll('.ik-shrine-page').forEach((root) => {
    const btn = root.querySelector('.ik-shrine-page__light');
    const label = root.querySelector('.ik-shrine-page__lightlabel');
    const count = root.querySelector('.ik-shrine-page__litcount');
    if (!btn || !count) return;

    let total = parseInt(root.dataset.ikLit, 10) || 0;
    let mine = false;
    try {
      const saved = parseInt(localStorage.getItem(KEY), 10);
      if (!Number.isNaN(saved)) { total = saved; mine = true; }
    } catch (err) { /* storage unavailable: carry on without it */ }

    const paint = () => {
      btn.setAttribute('aria-pressed', String(mine));
      count.textContent = String(total);
      if (label) label.textContent = mine ? 'Candle lit. Thank you' : 'Light a candle';
    };

    btn.addEventListener('click', () => {
      mine = !mine;
      total += mine ? 1 : -1;
      try { localStorage.setItem(KEY, String(total)); } catch (err) { /* ignore */ }
      paint();
    });
    paint();
  });
})();
