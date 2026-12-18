(() => {
  'use strict';

  const awards = [...document.querySelectorAll('.ik-award-ribbons')];
  const outputs = [...document.querySelectorAll('.ik-award-ribbons__citation')];

  // Choose an award to read its citation; choose it again to put it away.
  awards.forEach((award) => {
    award.addEventListener('click', () => {
      const on = award.getAttribute('aria-pressed') !== 'true';
      awards.forEach((a) => a.setAttribute('aria-pressed', String(a === award && on)));
      outputs.forEach((out) => {
        out.textContent = on ? award.dataset.ikCitation || '' : 'Nothing selected yet. The ribbons are shy.';
      });
    });
  });
})();
