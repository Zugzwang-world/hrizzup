(() => {
  'use strict';
  const KEY = 'ik:stamp-collection-wall';

  document.querySelectorAll('.ik-stamp-collection-wall').forEach((root) => {
    const stamps = [...root.querySelectorAll('.ik-stamp-collection-wall__stamp')];
    const count = root.querySelector('.ik-stamp-collection-wall__count');
    const detail = root.querySelector('.ik-stamp-collection-wall__detail');
    const initial = stamps.map((s) => s.hasAttribute('data-got'));
    let got = initial.slice();

    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (Array.isArray(saved) && saved.length === stamps.length) got = saved.map(Boolean);
    } catch (err) { got = initial.slice(); }

    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(got)); } catch (err) { /* ignore */ } };
    const paint = () => {
      stamps.forEach((s, i) => s.setAttribute('aria-pressed', String(got[i])));
      count.textContent = `${got.filter(Boolean).length} of ${stamps.length} stuck on`;
    };

    stamps.forEach((s, i) => {
      s.addEventListener('click', () => {
        got[i] = !got[i];
        detail.textContent = got[i]
          ? `${s.dataset.name}: a stamp from ${s.dataset.year}. Stuck on the wall!`
          : `${s.dataset.name} peeled off, waiting for a new home.`;
        save();
        paint();
      });
    });

    root.querySelector('.ik-stamp-collection-wall__reset').addEventListener('click', () => {
      got = stamps.map(() => false);
      detail.textContent = 'The wall is bare. Time to start again.';
      save();
      paint();
    });
    paint();
  });
})();
