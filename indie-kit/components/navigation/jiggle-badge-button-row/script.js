(() => {
  'use strict';

  document.querySelectorAll('.ik-jiggle-badge-button-row').forEach((root) => {
    const counter = root.querySelector('[data-ik-count]');
    let boops = 0;
    // Decoration buttons are not links: clicking one just gives it a wiggle and a tally.
    root.addEventListener('click', (e) => {
      const a = e.target.closest('a.ik-jiggle-badge-button-row__btn');
      if (a) { e.preventDefault(); return; }
      const deco = e.target.closest('[data-ik-boop]');
      if (!deco) return;
      boops += 1;
      if (counter) counter.textContent = String(boops);
      deco.classList.remove('is-booped');
      void deco.offsetWidth;
      deco.classList.add('is-booped');
    });
    root.addEventListener('animationend', (e) => {
      if (e.target.classList && e.target.classList.contains('is-booped')) e.target.classList.remove('is-booped');
    });
  });
})();
