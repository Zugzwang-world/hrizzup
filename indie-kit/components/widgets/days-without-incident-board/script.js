(() => {
  'use strict';
  const KEY = 'ik:days-without-incident-board';

  document.querySelectorAll('.ik-days-without-incident-board').forEach((root) => {
    const digits = root.querySelector('.ik-days-without-incident-board__digits');
    const bestEl = root.querySelector('.ik-days-without-incident-board__best');
    const what = root.querySelector('.ik-days-without-incident-board__what');
    let days = parseInt(root.dataset.ikDays, 10) || 0;
    let best = parseInt(bestEl.textContent, 10) || 0;
    if (root.dataset.ikWhat) what.textContent = root.dataset.ikWhat.toUpperCase();

    try {
      const s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (s && Number.isFinite(s.days) && Number.isFinite(s.best)) { days = s.days; best = s.best; }
    } catch (e) { /* ignore */ }

    const render = () => {
      const text = String(days).padStart(2, '0');
      digits.textContent = '';
      for (const ch of text) {
        const d = document.createElement('span');
        d.className = 'ik-days-without-incident-board__digit';
        d.textContent = ch;
        digits.appendChild(d);
      }
      digits.setAttribute('aria-label', days + (days === 1 ? ' day' : ' days'));
      best = Math.max(best, days);
      bestEl.textContent = best;
      try { localStorage.setItem(KEY, JSON.stringify({ days, best })); } catch (e) { /* ignore */ }
    };

    root.querySelector('.ik-days-without-incident-board__add').addEventListener('click', () => { days = Math.min(99, days + 1); render(); });
    root.querySelector('.ik-days-without-incident-board__oops').addEventListener('click', () => { days = 0; render(); });
    render();
  });
})();
