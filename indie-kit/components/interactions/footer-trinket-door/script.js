(() => {
  'use strict';

  document.querySelectorAll('.ik-footer-trinket-door').forEach((root) => {
    const trinket = root.querySelector('.ik-footer-trinket-door__trinket');
    const shelf = root.querySelector('.ik-footer-trinket-door__shelf');
    const tag = root.querySelector('.ik-footer-trinket-door__tag');
    const close = root.querySelector('.ik-footer-trinket-door__close');
    if (!trinket || !shelf) return;
    const rest = tag ? tag.textContent : '';
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const setOpen = (open) => {
      root.dataset.ikOpen = open ? 'true' : 'false';
      shelf.hidden = !open;
      trinket.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) {
        shelf.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
      } else {
        trinket.focus();
      }
    };

    trinket.addEventListener('click', (e) => {
      e.preventDefault();
      setOpen(root.dataset.ikOpen !== 'true');
    });
    if (close) close.addEventListener('click', () => setOpen(false));
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && root.dataset.ikOpen === 'true') setOpen(false);
    });

    root.querySelectorAll('.ik-footer-trinket-door__thing').forEach((btn) => {
      const show = () => { if (tag) tag.textContent = btn.dataset.tag; };
      const hide = () => { if (tag) tag.textContent = rest; };
      btn.addEventListener('mouseenter', show);
      btn.addEventListener('focus', show);
      btn.addEventListener('click', show);
      btn.addEventListener('mouseleave', hide);
    });
  });
})();
