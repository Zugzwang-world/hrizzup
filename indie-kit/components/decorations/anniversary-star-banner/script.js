(() => {
  'use strict';
  const KEY = 'ik:anniversary-star-banner';
  const MAX_YEARS = 40;

  document.querySelectorAll('.ik-anniversary-star-banner').forEach((root) => {
    const rows = root.querySelectorAll('.ik-anniversary-star-banner__row');
    const out = root.querySelector('[data-ik-years-out]');
    const unit = root.querySelector('[data-ik-unit]');
    const more = root.querySelector('[data-ik-more]');
    const reset = root.querySelector('[data-ik-reset]');
    const start = Math.max(1, parseInt(root.dataset.ikYears, 10) || 10);
    const per = Math.max(1, parseInt(root.dataset.ikPerYear, 10) || 2);
    let years = start;
    let seed = 7;
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

    try {
      const saved = parseInt(localStorage.getItem(KEY), 10);
      if (saved >= start && saved <= MAX_YEARS) years = saved;
    } catch (err) { /* ignore */ }

    const makeStar = (pop) => {
      const el = document.createElement('span');
      const kind = ['', 'b', 'c'][Math.floor(rand() * 3)];
      el.className = 'ik-anniversary-star-banner__star' +
        (kind ? ' ik-anniversary-star-banner__star--' + kind : '') +
        (pop ? ' ik-anniversary-star-banner__star--pop' : '');
      el.style.setProperty('--ik-d', (rand() * 3).toFixed(2));
      el.textContent = '\u2605';
      return el;
    };

    const render = (animate) => {
      const want = years * per;
      rows.forEach((row) => {
        while (row.children.length > want) row.lastElementChild.remove();
        while (row.children.length < want) row.appendChild(makeStar(animate));
      });
      out.textContent = String(years);
      unit.textContent = years === 1 ? 'year' : 'years';
      more.disabled = years >= MAX_YEARS;
      if (animate) {
        out.classList.remove('ik-anniversary-star-banner__years--bump');
        void out.offsetWidth;
        out.classList.add('ik-anniversary-star-banner__years--bump');
      }
    };

    const save = () => { try { localStorage.setItem(KEY, String(years)); } catch (err) { /* ignore */ } };

    more.addEventListener('click', () => { years = Math.min(MAX_YEARS, years + 1); render(true); save(); });
    reset.addEventListener('click', () => { years = start; render(false); save(); });
    render(false);
  });
})();
