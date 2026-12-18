(() => {
  'use strict';
  const KEY = 'ik:field-notes-page';

  document.querySelectorAll('.ik-field-notes-page').forEach((root) => {
    const specs = [...root.querySelectorAll('.ik-field-notes-page__spec')];
    const name = root.querySelector('.ik-field-notes-page__name');
    const latin = root.querySelector('.ik-field-notes-page__latin');
    const note = root.querySelector('.ik-field-notes-page__note');
    const count = root.querySelector('.ik-field-notes-page__count');
    const tick = root.querySelector('.ik-field-notes-page__tick');
    const reset = root.querySelector('.ik-field-notes-page__reset');
    if (!specs.length || !name || !count) return;

    let tallies = {};
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
      if (saved && typeof saved === 'object') tallies = saved;
    } catch (err) {
      tallies = {};
    }
    const save = () => {
      try { localStorage.setItem(KEY, JSON.stringify(tallies)); } catch (err) { /* private mode */ }
    };

    let current = specs[0];
    const show = (spec) => {
      current = spec;
      specs.forEach((s) => s.setAttribute('aria-pressed', String(s === spec)));
      name.textContent = spec.dataset.ikName || '';
      latin.textContent = spec.dataset.ikLatin || '';
      note.textContent = spec.dataset.ikNote || '';
      count.textContent = String(tallies[spec.dataset.ikName] || 0);
    };

    specs.forEach((spec) => spec.addEventListener('click', () => show(spec)));
    if (tick) {
      tick.addEventListener('click', () => {
        const k = current.dataset.ikName;
        tallies[k] = (tallies[k] || 0) + 1;
        count.textContent = String(tallies[k]);
        save();
      });
    }
    if (reset) {
      reset.addEventListener('click', () => {
        tallies[current.dataset.ikName] = 0;
        count.textContent = '0';
        save();
      });
    }
    show(specs[0]);
  });
})();
