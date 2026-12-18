(() => {
  'use strict';

  document.querySelectorAll('.ik-care-label-usage-terms').forEach((root) => {
    const button = root.querySelector('.ik-care-label-usage-terms__flip');
    const front = root.querySelector('.ik-care-label-usage-terms__face--front');
    const back = root.querySelector('.ik-care-label-usage-terms__face--back');
    if (!button || !front || !back) return;

    const show = (flipped) => {
      root.classList.toggle('is-flipped', flipped);
      button.setAttribute('aria-pressed', flipped ? 'true' : 'false');
      button.textContent = flipped ? 'flip it back' : 'flip the tag';
      front.setAttribute('aria-hidden', flipped ? 'true' : 'false');
      back.setAttribute('aria-hidden', flipped ? 'false' : 'true');
      front.inert = flipped;
      back.inert = !flipped;
    };

    show(root.getAttribute('data-ik-start') === 'back');
    button.addEventListener('click', () => show(!root.classList.contains('is-flipped')));
  });
})();
