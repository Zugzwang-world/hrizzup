(() => {
  'use strict';

  const ROOT = '.ik-pastel-plush-centered-box';
  const P = 'ik-pastel-plush-centered-box';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  const read = (key) => {
    try {
      return parseInt(window.localStorage.getItem(key) || '0', 10) || 0;
    } catch (e) {
      return 0;
    }
  };
  const write = (key, value) => {
    try {
      window.localStorage.setItem(key, String(value));
    } catch (e) {
      /* storage blocked: the count just lives for this visit */
    }
  };

  document.querySelectorAll(ROOT).forEach((root) => {
    const name = (root.getAttribute('data-ik-storage') || 'default').replace(/[^a-z0-9-]/gi, '');
    const key = 'ik:pastel-plush-centered-box:' + name + ':squishes';

    /* greeting: squish the mascot */
    const mascot = root.querySelector('.' + P + '__mascot');
    const num = root.querySelector('.' + P + '__count-num');
    let squishes = read(key);
    if (num) num.textContent = String(squishes);

    if (mascot && num) {
      mascot.addEventListener('click', () => {
        squishes += 1;
        num.textContent = String(squishes);
        write(key, squishes);
        if (!reduce.matches) {
          mascot.classList.remove('is-squished');
          void mascot.offsetWidth;
          mascot.classList.add('is-squished');
        }
      });
      mascot.addEventListener('animationend', () => mascot.classList.remove('is-squished'));
    }

    /* shelf: boop a plush to read its note */
    const note = root.querySelector('.' + P + '__note');
    const plushies = root.querySelectorAll('.' + P + '__plush');
    plushies.forEach((plush) => {
      plush.setAttribute('aria-pressed', 'false');
      plush.addEventListener('click', () => {
        plushies.forEach((other) => other.setAttribute('aria-pressed', other === plush ? 'true' : 'false'));
        if (note) note.textContent = plush.getAttribute('data-ik-note') || '';
      });
    });
  });
})();
