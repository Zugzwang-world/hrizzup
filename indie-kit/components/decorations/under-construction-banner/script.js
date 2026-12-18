(() => {
  'use strict';
  const KEY = 'ik:under-construction-banner';
  const NOTES = [
    'The builder is on a tea break.',
    'Hammering noises detected.',
    'Someone dropped a bucket. It was fine.',
    'The builder says: "nearly there". They always say that.',
    'A wall appeared. Nobody knows who ordered it.'
  ];

  document.querySelectorAll('.ik-under-construction-banner').forEach((root) => {
    const fill = root.querySelector('.ik-under-construction-banner__fill');
    const pct = root.querySelector('.ik-under-construction-banner__pct');
    const bar = root.querySelector('.ik-under-construction-banner__bar');
    const msg = root.querySelector('.ik-under-construction-banner__msg');
    const go = root.querySelector('.ik-under-construction-banner__go');
    const reset = root.querySelector('.ik-under-construction-banner__reset');
    const rooms = [...root.querySelectorAll('.ik-under-construction-banner__rooms li')];
    const start = Math.min(100, Math.max(0, parseInt(root.dataset.ikStart, 10) || 0));
    let value = start;

    try {
      const saved = parseInt(localStorage.getItem(KEY), 10);
      if (!Number.isNaN(saved)) value = Math.min(100, Math.max(0, saved));
    } catch (err) { /* private mode: start fresh */ }

    const paint = (note) => {
      root.style.setProperty('--ik-progress', value + '%');
      if (pct) pct.textContent = value + '%';
      if (bar) bar.setAttribute('aria-valuenow', String(value));
      rooms.forEach((li) => li.classList.toggle('is-done', value >= Number(li.dataset.ikAt)));
      if (msg && note) msg.textContent = value >= 100 ? 'All done! (Check again tomorrow, there will be more.)' : note;
      if (go) go.disabled = value >= 100;
      try { localStorage.setItem(KEY, String(value)); } catch (err) { /* ignore */ }
    };

    if (go) {
      go.addEventListener('click', () => {
        value = Math.min(100, value + 4 + Math.floor(Math.random() * 8));
        paint(NOTES[Math.floor(Math.random() * NOTES.length)]);
      });
    }
    if (reset) {
      reset.addEventListener('click', () => {
        value = start;
        paint('Back to the foundations. Classic.');
      });
    }
    paint('');
  });
})();
