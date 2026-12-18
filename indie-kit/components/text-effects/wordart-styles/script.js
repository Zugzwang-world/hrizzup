(() => {
  'use strict';

  document.querySelectorAll('.ik-wordart-styles').forEach((root) => {
    const input = root.querySelector('.ik-wordart-styles__input');
    const form = root.querySelector('.ik-wordart-styles__bar');
    const arts = root.querySelectorAll('[data-ik-art]');
    const cells = root.querySelectorAll('[data-ik-style]');
    const big = root.querySelector('[data-ik-big]');
    const preview = root.querySelector('.ik-wordart-styles__preview');
    const status = root.querySelector('[data-ik-status]');
    const fallback = root.dataset.ikDefault || (input ? input.defaultValue : '') || 'Bake Sale';

    if (form) form.addEventListener('submit', (event) => event.preventDefault());

    // Type in the box and every style rewrites itself.
    if (input) {
      input.addEventListener('input', () => {
        const words = input.value.trim() || fallback;
        arts.forEach((art) => {
          art.textContent = words;
        });
      });
    }

    // Pick a style card and the big preview wears it.
    cells.forEach((cell) => {
      cell.addEventListener('click', () => {
        const style = cell.dataset.ikStyle;
        cells.forEach((c) => c.setAttribute('aria-pressed', String(c === cell)));
        if (big) {
          [...big.classList].forEach((cls) => {
            if (cls.startsWith('ik-wordart-styles__art--')) big.classList.remove(cls);
          });
          big.classList.add('ik-wordart-styles__art--' + style);
        }
        if (preview) {
          preview.classList.toggle('ik-wordart-styles__preview--dark', cell.classList.contains('ik-wordart-styles__cell--dark'));
        }
        const name = cell.querySelector('.ik-wordart-styles__name');
        if (status && name) status.textContent = 'Style ' + name.textContent;
      });
    });
  });
})();
