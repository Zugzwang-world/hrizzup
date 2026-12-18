(() => {
  'use strict';

  document.querySelectorAll('.ik-mixed-source-quote-wall').forEach((root) => {
    const buttons = [...root.querySelectorAll('[data-ik-filter]')];
    const cards = [...root.querySelectorAll('.ik-mixed-source-quote-wall__card')];
    const pick = root.querySelector('.ik-mixed-source-quote-wall__pick');
    const PICKED = 'ik-mixed-source-quote-wall__card--picked';
    let last = -1;

    const visible = () => cards.filter((c) => !c.hidden);
    const clearPick = () => cards.forEach((c) => c.classList.remove(PICKED));

    buttons.forEach((btn) => btn.addEventListener('click', () => {
      const want = btn.dataset.ikFilter;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      clearPick();
      cards.forEach((c) => { c.hidden = want !== 'all' && c.dataset.ikKind !== want; });
    }));

    pick.addEventListener('click', () => {
      const pool = visible();
      if (!pool.length) return;
      let next = Math.floor(Math.random() * pool.length);
      if (pool.length > 1 && pool[next] === cards[last]) next = (next + 1) % pool.length;
      clearPick();
      const card = pool[next];
      last = cards.indexOf(card);
      card.classList.add(PICKED);
      card.setAttribute('tabindex', '-1');
      card.focus({ preventScroll: false });
    });
  });
})();
