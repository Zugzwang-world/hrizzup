(() => {
  'use strict';

  document.querySelectorAll('.ik-scrapbook-collage').forEach((root) => {
    const cards = [...root.querySelectorAll('.ik-scrapbook-collage__card')];
    let top = 1;
    // Each pin pulls its card to the top of the pile.
    cards.forEach((card) => {
      const pin = card.querySelector('.ik-scrapbook-collage__pin');
      if (!pin) return;
      pin.addEventListener('click', () => {
        top += 1;
        card.style.zIndex = String(top);
        cards.forEach((c) => c.removeAttribute('data-ik-front'));
        card.setAttribute('data-ik-front', '');
      });
    });
  });
})();
