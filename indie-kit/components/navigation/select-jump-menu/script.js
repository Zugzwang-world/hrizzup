(() => {
  'use strict';

  document.querySelectorAll('.ik-select-jump-menu').forEach((root) => {
    const select = root.querySelector('.ik-select-jump-menu__select');
    const where = root.querySelector('.ik-select-jump-menu__where');
    const blurb = root.querySelector('.ik-select-jump-menu__blurb');
    const screen = root.querySelector('.ik-select-jump-menu__screen');
    if (!select) return;
    const auto = root.dataset.ikAuto === 'true';
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const jump = () => {
      const opt = select.options[select.selectedIndex];
      if (!opt || !opt.value) {
        if (where) where.textContent = 'Now at: Lobby';
        if (blurb) blurb.textContent = 'Pick somewhere first, silly.';
        return;
      }
      // A real site would set window.location.href = opt.value here.
      if (where) where.textContent = 'Now at: ' + opt.textContent;
      if (blurb) blurb.textContent = opt.dataset.blurb || '';
      if (screen && !reduce) {
        screen.classList.remove('is-zooming');
        void screen.offsetWidth;
        screen.classList.add('is-zooming');
      }
    };

    root.addEventListener('submit', (e) => { e.preventDefault(); jump(); });
    // data-ik-auto="true" jumps as soon as a choice is made (less accessible, so off by default)
    if (auto) select.addEventListener('change', jump);
  });
})();
