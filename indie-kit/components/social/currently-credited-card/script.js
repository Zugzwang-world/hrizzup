(() => {
  'use strict';

  document.querySelectorAll('.ik-currently-credited-card').forEach((root) => {
    root.querySelectorAll('[data-fill]').forEach((el) => el.style.setProperty('--ik-fill', `${el.dataset.fill}%`));
    const toggles = [...root.querySelectorAll('.ik-currently-credited-card__toggle')];
    toggles.forEach((btn) => {
      const panel = root.querySelector(`#${btn.getAttribute('aria-controls')}`);
      if (!panel) return;
      btn.addEventListener('click', () => {
        const open = btn.getAttribute('aria-expanded') !== 'true';
        // one open at a time, like a small accordion
        toggles.forEach((other) => {
          const p = root.querySelector(`#${other.getAttribute('aria-controls')}`);
          const isThis = other === btn;
          other.setAttribute('aria-expanded', String(isThis && open));
          if (p) p.hidden = !(isThis && open);
        });
      });
    });
  });
})();
