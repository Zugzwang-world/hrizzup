(() => {
  'use strict';

  document.querySelectorAll('.ik-webcomic-directory-listing-cards').forEach((root) => {
    const cards = [...root.querySelectorAll('.ik-webcomic-directory-listing-cards__card')];
    const chips = [...root.querySelectorAll('[data-ik-genre]')];
    const count = root.querySelector('[data-ik-count]');
    const empty = root.querySelector('[data-ik-empty]');
    const surprise = root.querySelector('[data-ik-surprise]');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let genre = 'all';

    const visible = () => cards.filter((c) => !c.hidden);
    const apply = () => {
      cards.forEach((c) => {
        c.hidden = !(genre === 'all' || c.dataset.ikGenres.split(' ').includes(genre));
        c.dataset.ikPick = 'false';
      });
      chips.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ikGenre === genre)));
      const n = visible().length;
      count.textContent = `${n} comic${n === 1 ? '' : 's'}`;
      empty.hidden = n > 0;
    };

    chips.forEach((b) => b.addEventListener('click', () => { genre = b.dataset.ikGenre; apply(); }));
    surprise.addEventListener('click', () => {
      const pool = visible();
      if (!pool.length) return;
      cards.forEach((c) => { c.dataset.ikPick = 'false'; });
      const pick = pool[Math.floor(Math.random() * pool.length)];
      pick.dataset.ikPick = 'true';
      pick.scrollIntoView({ block: 'center', behavior: reduce.matches ? 'auto' : 'smooth' });
      count.textContent = `Try: ${pick.querySelector('.ik-webcomic-directory-listing-cards__name').textContent}`;
    });
    apply();
  });
})();
