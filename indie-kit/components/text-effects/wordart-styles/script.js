(() => {
  'use strict';

  document.querySelectorAll('.ik-wordart-styles').forEach((root) => {
    const input = root.querySelector('.ik-wordart-styles__input');
    const form = root.querySelector('.ik-wordart-styles__bar');
    const arts = root.querySelectorAll('[data-ik-art]');
    if (!input) return;

    if (form) form.addEventListener('submit', (event) => event.preventDefault());

    // Type in the box and every style rewrites itself.
    input.addEventListener('input', () => {
      const words = input.value.trim() || 'Bake Sale';
      arts.forEach((art) => {
        art.textContent = words;
      });
    });
  });
})();
