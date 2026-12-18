(() => {
  'use strict';

  document.querySelectorAll('.ik-wiki-infobox').forEach((root) => {
    root.querySelectorAll('.ik-wiki-infobox__toggle').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = root.querySelector(`#${btn.getAttribute('aria-controls')}`);
        const open = btn.getAttribute('aria-expanded') !== 'true';
        btn.setAttribute('aria-expanded', String(open));
        if (target) target.hidden = !open;
      });
    });

    const unitBtn = root.querySelector('.ik-wiki-infobox__unit');
    const metres = [...root.querySelectorAll('[data-ik-m]')];
    const degrees = [...root.querySelectorAll('[data-ik-c]')];
    unitBtn.addEventListener('click', () => {
      const imperial = unitBtn.getAttribute('aria-pressed') !== 'true';
      unitBtn.setAttribute('aria-pressed', String(imperial));
      unitBtn.textContent = imperial ? 'Show metric units' : 'Show imperial units';
      metres.forEach((el) => {
        const m = Number(el.dataset.ikM);
        el.textContent = imperial ? `${Math.round(m * 3.28084)} ft` : `${m} m`;
      });
      degrees.forEach((el) => {
        const c = Number(el.dataset.ikC);
        el.textContent = imperial ? `${Math.round(c * 1.8 + 32)} \u00B0F` : `${c} \u00B0C`;
      });
    });
  });
})();
