(() => {
  'use strict';

  document.querySelectorAll('.ik-favourites-media-shelf').forEach((root) => {
    const items = [...root.querySelectorAll('.ik-favourites-media-shelf__item')];
    const kind = root.querySelector('.ik-favourites-media-shelf__kind');
    const name = root.querySelector('.ik-favourites-media-shelf__name');
    const note = root.querySelector('.ik-favourites-media-shelf__note');
    if (!items.length || !kind || !name || !note) return;

    const show = (item) => {
      const on = item.getAttribute('aria-pressed') !== 'true';
      items.forEach((other) => other.setAttribute('aria-pressed', 'false'));
      if (on) {
        item.setAttribute('aria-pressed', 'true');
        kind.textContent = item.dataset.kind || '';
        name.textContent = item.dataset.title || '';
        note.textContent = item.dataset.note || '';
      } else {
        kind.textContent = 'pick something off the shelf';
        name.textContent = 'Click a spine or a case';
        note.textContent = 'Each one has a note from me about why it stays.';
      }
    };

    items.forEach((item) => item.addEventListener('click', () => show(item)));
  });
})();
