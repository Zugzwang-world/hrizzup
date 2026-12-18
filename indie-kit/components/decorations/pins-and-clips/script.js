(() => {
  'use strict';

  document.querySelectorAll('.ik-pins-and-clips').forEach((root) => {
    const pins = [...root.querySelectorAll('.ik-pins-and-clips__pin')];
    const reset = root.querySelector('.ik-pins-and-clips__reset');

    // One pin out: the card swings from the other. All pins out: it drops.
    const refresh = (card) => {
      const own = [...card.querySelectorAll('.ik-pins-and-clips__pin')];
      if (!own.length) return;
      const out = own.filter((p) => p.getAttribute('aria-pressed') === 'true');
      card.classList.toggle('is-dropped', out.length === own.length);
      const hanging = out.length > 0 && out.length < own.length;
      card.classList.toggle('is-hanging', hanging);
      card.classList.toggle('is-hang-r', hanging && out[0].classList.contains('ik-pins-and-clips__pin--l'));
    };

    pins.forEach((pin) => {
      pin.addEventListener('click', () => {
        pin.setAttribute('aria-pressed', String(pin.getAttribute('aria-pressed') !== 'true'));
        const card = pin.closest('.ik-pins-and-clips__card');
        if (card) refresh(card);
      });
    });

    if (reset) {
      reset.addEventListener('click', () => {
        pins.forEach((p) => p.setAttribute('aria-pressed', 'false'));
        root.querySelectorAll('.ik-pins-and-clips__card').forEach((c) => {
          c.classList.remove('is-dropped', 'is-hanging', 'is-hang-r');
        });
      });
    }
  });
})();
