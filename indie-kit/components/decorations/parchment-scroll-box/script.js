(() => {
  'use strict';

  const P = 'ik-parchment-scroll-box';

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const button = root.querySelector(`.${P}__toggle`);
    const sheet = root.querySelector(`.${P}__sheet`);
    if (!button || !sheet) return;

    const openLabel = button.dataset.ikOpenLabel || 'Unroll the scroll';
    const closeLabel = button.textContent;

    function set(open) {
      root.classList.toggle(`${P}--rolled`, !open);
      button.setAttribute('aria-expanded', String(open));
      button.textContent = open ? closeLabel : openLabel;
      // rolled paper must not be reachable by keyboard or screen reader
      sheet.inert = !open;
    }

    button.addEventListener('click', () => {
      set(root.classList.contains(`${P}--rolled`));
    });

    if (root.dataset.ikStart === 'rolled') set(false);
  });
})();
