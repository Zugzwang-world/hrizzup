(() => {
  'use strict';

  document.querySelectorAll('.ik-content-warnings-semicolon-list').forEach((root) => {
    const items = [...root.querySelectorAll('.ik-content-warnings-semicolon-list__item')];
    const note = root.querySelector('.ik-content-warnings-semicolon-list__note');
    const all = root.querySelector('.ik-content-warnings-semicolon-list__all');
    const hint = '\u25B8 Tap a bar to see what it covers.';

    const sync = () => {
      const open = items.filter((i) => i.getAttribute('aria-pressed') === 'true');
      if (all) {
        const every = open.length === items.length;
        all.setAttribute('aria-pressed', every ? 'true' : 'false');
        all.textContent = every ? 'cover all' : 'reveal all';
      }
    };

    items.forEach((item) => {
      item.addEventListener('click', () => {
        const on = item.getAttribute('aria-pressed') !== 'true';
        item.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (note) note.textContent = on ? '\u25B8 ' + item.textContent + ': ' + item.dataset.note : hint;
        sync();
      });
    });

    if (all) {
      all.addEventListener('click', () => {
        const reveal = all.getAttribute('aria-pressed') !== 'true';
        items.forEach((i) => i.setAttribute('aria-pressed', reveal ? 'true' : 'false'));
        if (note) note.textContent = reveal ? '\u25B8 All warnings are showing. Take care of yourself.' : hint;
        sync();
      });
    }
  });
})();
