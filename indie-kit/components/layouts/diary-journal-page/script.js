(() => {
  'use strict';
  const KEY = 'ik:diary-journal-page';

  document.querySelectorAll('.ik-diary-journal-page').forEach((root) => {
    const chips = [...root.querySelectorAll('.ik-diary-journal-page__chip')];
    const entries = [...root.querySelectorAll('.ik-diary-journal-page__entry')];
    if (!chips.length) return;

    const apply = (mood) => {
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.ikMood === mood)));
      entries.forEach((e) => { e.hidden = mood !== 'all' && e.dataset.ikMood !== mood; });
      try { localStorage.setItem(KEY, mood); } catch (err) { /* private mode: fine */ }
    };

    chips.forEach((c) => c.addEventListener('click', () => apply(c.dataset.ikMood)));
    let saved = 'all';
    try { saved = localStorage.getItem(KEY) || 'all'; } catch (err) { /* ignore */ }
    apply(chips.some((c) => c.dataset.ikMood === saved) ? saved : 'all');

    root.addEventListener('click', (e) => {
      if (e.target.closest('a[href="#"]')) e.preventDefault();
    });
  });
})();
