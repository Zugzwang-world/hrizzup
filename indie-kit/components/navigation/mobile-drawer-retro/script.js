(() => {
  'use strict';

  document.querySelectorAll('.ik-mobile-drawer-retro').forEach((root) => {
    const toggle = root.querySelector('.ik-mobile-drawer-retro__toggle');
    const drawer = root.querySelector('.ik-mobile-drawer-retro__drawer');
    const scrim = root.querySelector('.ik-mobile-drawer-retro__scrim');
    const page = root.querySelector('.ik-mobile-drawer-retro__page');
    const links = [...root.querySelectorAll('.ik-mobile-drawer-retro__link')];
    if (!toggle || !drawer) return;

    const setOpen = (open, focusToggle, quiet) => {
      root.classList.toggle('ik-mobile-drawer-retro--open', open);
      toggle.setAttribute('aria-expanded', String(open));
      if (page) {
        if (open) page.setAttribute('inert', '');
        else page.removeAttribute('inert');
      }
      if (open && links[0] && !quiet) {
        const current = links.find((a) => a.getAttribute('aria-current') === 'page');
        (current || links[0]).focus({ preventScroll: true });
      } else if (focusToggle) {
        toggle.focus();
      }
    };

    toggle.addEventListener('click', () => {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true', false);
    });
    // data-ik-open="true" starts with the drawer out (focus stays put), so a demo shows it straight away.
    if (root.dataset.ikOpen === 'true') setOpen(true, false, true);
    if (scrim) scrim.addEventListener('click', () => setOpen(false, true));

    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        e.preventDefault();
        setOpen(false, true);
      }
    });

    links.forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault(); // demo links go nowhere; a real site would navigate
        links.forEach((a) => a.removeAttribute('aria-current'));
        link.setAttribute('aria-current', 'page');
        setOpen(false, true);
      });
    });
  });
})();
