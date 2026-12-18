(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-ingredients-label-notice').forEach((root) => {
    const min = parseInt(root.dataset.ikMinWidth, 10) || 900;
    const widthRow = root.querySelector('[data-ik-check="width"]');
    const widthOut = root.querySelector('[data-ik-width-result]');
    const browserRow = root.querySelector('[data-ik-check="browser"]');
    const browserOut = root.querySelector('[data-ik-browser-result]');
    const live = root.querySelector('[data-ik-live]');
    const agree = root.querySelector('[data-ik-agree]');
    const enter = root.querySelector('[data-ik-enter]');

    const mark = (row, ok) => {
      row.classList.toggle('ik-ingredients-label-notice__row--ok', ok);
      row.classList.toggle('ik-ingredients-label-notice__row--bad', !ok);
    };

    const measure = () => {
      const w = window.innerWidth;
      const wide = w >= min;
      widthOut.textContent = min + ' px (you: ' + w + ')';
      mark(widthRow, wide);
      const modern = !!(window.CSS && CSS.supports && CSS.supports('display', 'grid') && CSS.supports('aspect-ratio', '1'));
      browserOut.textContent = modern ? 'any fresh one (you: yes!)' : 'any fresh one (you: vintage)';
      mark(browserRow, modern);
      live.textContent = (wide ? 'Your window is roomy enough. ' : 'Squeezy! This site wants ' + min + ' px. ') +
        (modern ? 'Your browser is fresh and crunchy.' : 'Older browser? It mostly works, honest, the sidebars just sulk.');
    };

    measure();
    let timer = 0;
    window.addEventListener('resize', () => {
      clearTimeout(timer);
      timer = setTimeout(measure, reduce.matches ? 0 : 120);
    });

    const sync = () => {
      enter.setAttribute('aria-disabled', agree.checked ? 'false' : 'true');
      enter.textContent = agree.checked ? 'Enter the site' : 'Read the label first';
    };
    sync();
    agree.addEventListener('change', sync);

    enter.addEventListener('click', (e) => {
      e.preventDefault();
      if (enter.getAttribute('aria-disabled') === 'true') {
        live.textContent = 'Tick the box when you have read the label.';
        return;
      }
      live.textContent = 'Welcome in! Mind the sidebars.';
    });
  });
})();
