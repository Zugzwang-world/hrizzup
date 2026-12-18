(() => {
  'use strict';

  const build = (target, text) => {
    target.textContent = '';
    target.setAttribute('aria-label', text.trim());
    let index = 0;
    text.trim().split(/\s+/).forEach((part, n, all) => {
      if (!part) return;
      const word = document.createElement('span');
      word.className = 'ik-wave-bounce-letters__word';
      word.setAttribute('aria-hidden', 'true');
      [...part].forEach((ch) => {
        const span = document.createElement('span');
        span.className = 'ik-wave-bounce-letters__ch';
        span.style.setProperty('--i', String(index));
        span.textContent = ch;
        word.appendChild(span);
        index += 1;
      });
      target.appendChild(word);
      if (n < all.length - 1) target.appendChild(document.createTextNode(' '));
    });
  };

  document.querySelectorAll('.ik-wave-bounce-letters').forEach((root) => {
    const target = root.querySelector('[data-ik-wave]');
    const form = root.querySelector('.ik-wave-bounce-letters__form');
    const input = root.querySelector('.ik-wave-bounce-letters__input');
    if (!target) return;

    root.style.setProperty('--ik-delay', (parseFloat(root.dataset.ikDelay) || 0.08) + 's');
    root.querySelectorAll('[data-ik-wave]').forEach((el) => build(el, el.textContent));

    if (form && input) {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const words = input.value.trim();
        if (words) build(target, words);
      });
    }
  });
})();
