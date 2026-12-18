(() => {
  'use strict';

  document.querySelectorAll('.ik-y2k-eye-nav-art-wall').forEach((root) => {
    const pieces = [...root.querySelectorAll('.ik-y2k-eye-nav-art-wall__piece')];
    const filters = [...root.querySelectorAll('.ik-y2k-eye-nav-art-wall__filter')];
    const gate = root.querySelector('.ik-y2k-eye-nav-art-wall__gate');
    const title = root.querySelector('.ik-y2k-eye-nav-art-wall__viewer-title');
    const note = root.querySelector('.ik-y2k-eye-nav-art-wall__viewer-note');
    root.dataset.adult = 'no';

    const apply = (kind) => {
      pieces.forEach((p) => { p.hidden = kind !== 'all' && p.dataset.kind !== kind; });
      filters.forEach((f) => f.setAttribute('aria-pressed', String(f.dataset.filter === kind)));
    };
    filters.forEach((f) => f.addEventListener('click', () => apply(f.dataset.filter)));

    if (gate) {
      gate.addEventListener('click', () => {
        const on = root.dataset.adult !== 'yes';
        root.dataset.adult = on ? 'yes' : 'no';
        gate.setAttribute('aria-pressed', String(on));
        gate.textContent = on ? 'afterdark shown (click to hide)' : 'I am 18+, show afterdark';
      });
    }

    pieces.forEach((p) => {
      p.querySelector('button').addEventListener('click', () => {
        const hidden = p.dataset.kind === 'afterdark' && root.dataset.adult !== 'yes';
        pieces.forEach((q) => q.removeAttribute('aria-current'));
        p.setAttribute('aria-current', 'true');
        title.textContent = hidden ? 'Afterdark shelf' : p.dataset.title;
        note.textContent = hidden ? 'Press the 18+ button above to reveal this one.' : p.dataset.note;
      });
    });
  });
})();
