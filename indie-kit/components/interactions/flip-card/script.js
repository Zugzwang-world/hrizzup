(() => {
  'use strict';

  document.querySelectorAll('.ik-flip-card').forEach((root) => {
    const cards = [...root.querySelectorAll('.ik-flip-card__card')];
    const all = root.querySelector('.ik-flip-card__all');

    // Only the face that is showing is readable by assistive tech.
    const sync = (card) => {
      const flipped = card.getAttribute('aria-pressed') === 'true';
      const front = card.querySelector('.ik-flip-card__face--front');
      const back = card.querySelector('.ik-flip-card__face--back');
      if (front) front.setAttribute('aria-hidden', flipped ? 'true' : 'false');
      if (back) back.setAttribute('aria-hidden', flipped ? 'false' : 'true');
    };
    const set = (card, flipped) => {
      card.setAttribute('aria-pressed', flipped ? 'true' : 'false');
      sync(card);
    };

    cards.forEach((card) => {
      sync(card);
      card.addEventListener('click', () => set(card, card.getAttribute('aria-pressed') !== 'true'));
    });

    if (all) {
      all.addEventListener('click', () => {
        const anyFront = cards.some((c) => c.getAttribute('aria-pressed') !== 'true');
        cards.forEach((c) => set(c, anyFront));
        all.textContent = anyFront ? 'Flip them back' : 'Flip all three';
      });
    }
  });
})();
