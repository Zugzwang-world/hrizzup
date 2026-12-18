(() => {
  'use strict';
  const KEY = 'ik:badge-new-hot';

  // Visiting a link clears the sticker that sits next to it; the choice is remembered.
  const items = [...document.querySelectorAll('.ik-badge-new-hot--sm')].map((badge, i) => {
    const row = badge.closest('li');
    return { badge, row, id: String(i) };
  });

  let seen = [];
  try { seen = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (err) { seen = []; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(seen)); } catch (err) { /* ignore */ } };

  items.forEach(({ badge, row, id }) => {
    if (seen.includes(id)) badge.classList.add('is-seen');
    const link = row && row.querySelector('a');
    if (!link) return;
    link.addEventListener('click', (event) => {
      event.preventDefault();
      badge.classList.add('is-seen');
      if (!seen.includes(id)) seen.push(id);
      save();
    });
  });

  document.querySelectorAll('.ik-badge-new-hot__reset').forEach((btn) => {
    btn.addEventListener('click', () => {
      seen = [];
      save();
      items.forEach(({ badge }) => badge.classList.remove('is-seen'));
    });
  });
})();
