(() => {
  'use strict';
  const KEY = 'ik:random-quote';
  const QUOTES = [
    ['The best bookmark is a pressed daffodil and a bus ticket.', 'Wilmot Adeyemi-Park, librarian'],
    ['I trust any website that still has a guestbook.', 'Posy Lindqvist, webmaster of nothing'],
    ['A tidy desktop is just a messy desktop that has been lied to.', 'Orrin Fenwick, repair shop wall'],
    ['Never apologise for the song you played eleven times in a row.', 'Dottie Maraval, radio diary'],
    ['Wherever you go, bring a pencil and a small amount of nerve.', 'Ignatius Brackwater, field notes'],
    ['The moon does not need a plugin to be impressive.', 'Saffy Orlowe, night shift'],
    ['If it blinks, someone loved it enough to make it blink.', 'Tamsin Quill, pixel hoarder'],
    ['Slow internet builds character. Fast internet builds more internet.', 'Bartholomew Nix, dial-up veteran'],
    ['Water the plant, then write the letter, then wash the cup.', 'Marigold Teague, sticky note'],
    ['Everything looks like a good idea at 2 a.m. and a great idea at 2:05.', 'Cormac Vesper, back of a receipt'],
    ['I keep my best thoughts in a drawer marked "later".', 'Ottoline Rafferty, card catalogue'],
    ['Be the kind of stranger that leaves a gift in the comment box.', 'Elowen Tashiro, zine margin']
  ];

  document.querySelectorAll('.ik-random-quote').forEach((root) => {
    const card = root.querySelector('[data-ik-card]');
    const quoteEl = root.querySelector('[data-ik-quote]');
    const authorEl = root.querySelector('[data-ik-author]');
    const countEl = root.querySelector('[data-ik-count]');
    const pinned = root.querySelector('[data-ik-pinned]');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let index = -1;

    const show = (i, animate) => {
      index = i;
      quoteEl.textContent = QUOTES[i][0];
      authorEl.textContent = QUOTES[i][1];
      countEl.textContent = 'card ' + (i + 1) + ' of ' + QUOTES.length;
      if (animate && !reduce.matches) {
        card.classList.remove('is-sliding');
        void card.offsetWidth;
        card.classList.add('is-sliding');
      }
    };

    const pick = () => {
      let i = Math.floor(Math.random() * QUOTES.length);
      if (i === index) i = (i + 1) % QUOTES.length;
      show(i, true);
    };

    let start = Math.floor(Math.random() * QUOTES.length);
    try {
      const saved = parseInt(localStorage.getItem(KEY), 10);
      if (!Number.isNaN(saved) && saved >= 0 && saved < QUOTES.length && root.dataset.ikAutoload === '1') start = saved;
    } catch (err) { /* private mode */ }
    show(start, false);

    root.querySelector('[data-ik-next]').addEventListener('click', pick);
    root.querySelector('[data-ik-copy]').addEventListener('click', () => {
      try { localStorage.setItem(KEY, String(index)); } catch (err) { /* ignore */ }
      pinned.hidden = false;
      pinned.textContent = 'Pinned card ' + (index + 1) + '. It will be here next visit.';
    });
  });
})();
