(() => {
  'use strict';

  document.querySelectorAll('.ik-spoiler-reveal-text').forEach((root) => {
    const spoilers = [...root.querySelectorAll('.ik-spoiler-reveal-text__spoiler')];
    const all = root.querySelector('.ik-spoiler-reveal-text__all');
    const count = root.querySelector('.ik-spoiler-reveal-text__count');

    // While hidden, assistive tech hears "spoiler" instead of the secret.
    const apply = (btn, open) => {
      btn.setAttribute('aria-expanded', String(open));
      const txt = btn.querySelector('.ik-spoiler-reveal-text__txt');
      if (open) {
        btn.removeAttribute('aria-label');
        if (txt) txt.removeAttribute('aria-hidden');
      } else {
        btn.setAttribute('aria-label', 'Spoiler, press to reveal');
        if (txt) txt.setAttribute('aria-hidden', 'true');
      }
    };

    const update = () => {
      const open = spoilers.filter((b) => b.getAttribute('aria-expanded') === 'true').length;
      if (count) count.textContent = open + ' of ' + spoilers.length + ' spoilers revealed';
      if (all) all.textContent = open === spoilers.length ? 'hide everything again' : 'reveal everything';
    };

    spoilers.forEach((btn) => {
      apply(btn, false);
      btn.addEventListener('click', () => {
        apply(btn, btn.getAttribute('aria-expanded') !== 'true');
        update();
      });
    });

    if (all) {
      all.addEventListener('click', () => {
        const everyOpen = spoilers.every((b) => b.getAttribute('aria-expanded') === 'true');
        spoilers.forEach((b) => apply(b, !everyOpen));
        update();
      });
    }
    update();
  });
})();
