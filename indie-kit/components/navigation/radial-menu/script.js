(() => {
  'use strict';

  document.querySelectorAll('.ik-radial-menu').forEach((root) => {
    const core = root.querySelector('.ik-radial-menu__core');
    const label = root.querySelector('.ik-radial-menu__corelabel');
    const where = root.querySelector('.ik-radial-menu__where strong');
    const items = [...root.querySelectorAll('.ik-radial-menu__item')];
    const links = items.map((li) => li.querySelector('.ik-radial-menu__link'));
    if (!core || !items.length) return;

    const start = parseFloat(root.dataset.ikStart);
    const startDeg = Number.isNaN(start) ? -90 : start;
    const home = label ? label.textContent : 'MENU';

    // lay the items round the wheel
    items.forEach((li, i) => {
      const a = ((startDeg + (360 / items.length) * i) * Math.PI) / 180;
      li.style.setProperty('--ik-cos', Math.cos(a).toFixed(4));
      li.style.setProperty('--ik-sin', Math.sin(a).toFixed(4));
      li.style.setProperty('--ik-i', String(i));
    });

    const nameOf = (a) => a.querySelector('.ik-radial-menu__name').textContent;
    const setLabel = (text) => { if (label) label.textContent = text; };
    const isOpen = () => root.classList.contains('ik-radial-menu--open');

    const setOpen = (open, refocus) => {
      root.classList.toggle('ik-radial-menu--open', open);
      core.setAttribute('aria-expanded', String(open));
      links.forEach((a) => { a.tabIndex = open ? 0 : -1; });
      setLabel(open ? 'CLOSE' : home);
      if (open && refocus !== null) {
        const cur = links.find((a) => a.getAttribute('aria-current') === 'page') || links[0];
        window.setTimeout(() => cur.focus({ preventScroll: true }), 60);
      } else if (refocus) {
        core.focus();
      }
    };
    setOpen(root.dataset.ikOpen === 'true', null);

    core.addEventListener('click', () => setOpen(!isOpen(), false));

    links.forEach((a, i) => {
      const show = () => setLabel(nameOf(a).toUpperCase());
      const hide = () => setLabel(isOpen() ? 'CLOSE' : home);
      a.addEventListener('mouseenter', show);
      a.addEventListener('focus', show);
      a.addEventListener('mouseleave', hide);
      a.addEventListener('blur', hide);
      a.addEventListener('click', (e) => {
        e.preventDefault();
        links.forEach((l) => l.removeAttribute('aria-current'));
        a.setAttribute('aria-current', 'page');
        if (where) where.textContent = nameOf(a);
        setOpen(false, true);
      });
      a.addEventListener('keydown', (e) => {
        let to = -1;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') to = (i + 1) % links.length;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') to = (i - 1 + links.length) % links.length;
        if (to >= 0) {
          e.preventDefault();
          links[to].focus();
        }
      });
    });

    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen()) {
        e.preventDefault();
        setOpen(false, true);
      }
    });
  });
})();
