(() => {
  'use strict';
  document.querySelectorAll('.ik-stamp-links-visit-note').forEach((root) => {
    const stamps = root.querySelectorAll('.ik-stamp-links-visit-note__stamp');
    const note = root.querySelector('.ik-stamp-links-visit-note__note');
    const name = root.querySelector('.ik-stamp-links-visit-note__name');
    const text = root.querySelector('.ik-stamp-links-visit-note__text');
    const close = root.querySelector('.ik-stamp-links-visit-note__close');
    const hide = () => {
      note.hidden = true;
      stamps.forEach((s) => s.setAttribute('aria-pressed', 'false'));
    };
    stamps.forEach((s) => {
      s.setAttribute('aria-pressed', 'false');
      s.addEventListener('click', () => {
        const already = s.getAttribute('aria-pressed') === 'true';
        hide();
        if (already) return;
        s.setAttribute('aria-pressed', 'true');
        name.textContent = s.dataset.name;
        text.textContent = s.dataset.note;
        note.hidden = false;
      });
    });
    close.addEventListener('click', hide);
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') hide();
    });
  });
})();
