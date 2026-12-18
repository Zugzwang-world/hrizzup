(() => {
  'use strict';

  document.querySelectorAll('.ik-postcard').forEach((root) => {
    const btn = root.querySelector('.ik-postcard__flip');
    const card = root.querySelector('.ik-postcard__card');
    const front = root.querySelector('.ik-postcard__side--front');
    const back = root.querySelector('.ik-postcard__side--back');
    if (!btn || !card || !front || !back) return;
    let flipped = false;

    const render = () => {
      root.classList.toggle('ik-postcard--flipped', flipped);
      btn.setAttribute('aria-pressed', String(flipped));
      btn.textContent = flipped ? 'turn it back to the picture' : 'turn the postcard over';
      front.setAttribute('aria-hidden', String(flipped));
      back.setAttribute('aria-hidden', String(!flipped));
    };
    btn.addEventListener('click', () => { flipped = !flipped; render(); });
    card.addEventListener('click', () => { flipped = !flipped; render(); });
    render();
  });
})();
