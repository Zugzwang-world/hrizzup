(() => {
  'use strict';

  document.querySelectorAll('.ik-cd-jewel-case').forEach((root) => {
    const pages = [...root.querySelectorAll('.ik-cd-jewel-case__page')];
    const pageNo = root.querySelector('.ik-cd-jewel-case__pageno');
    const btn = (name) => root.querySelector(`[data-action="${name}"]`);
    const openBtn = btn('open');
    const prev = btn('prev');
    const next = btn('next');
    const spin = btn('spin');
    let index = 0;

    const show = () => {
      pages.forEach((p, i) => { p.hidden = i !== index; });
      if (pageNo) pageNo.textContent = `page ${index + 1} / ${pages.length}`;
      const isOpen = root.classList.contains('ik-cd-jewel-case--open');
      prev.disabled = !isOpen || index === 0;
      next.disabled = !isOpen || index === pages.length - 1;
      spin.disabled = !isOpen;
    };

    openBtn.addEventListener('click', () => {
      const open = root.classList.toggle('ik-cd-jewel-case--open');
      openBtn.setAttribute('aria-expanded', String(open));
      openBtn.textContent = open ? 'Close the case' : 'Open the case';
      spin.disabled = !open;
      if (!open) {
        root.classList.remove('ik-cd-jewel-case--spin');
        spin.setAttribute('aria-pressed', 'false');
      }
      show();
    });
    prev.addEventListener('click', () => { index = Math.max(0, index - 1); show(); });
    next.addEventListener('click', () => { index = Math.min(pages.length - 1, index + 1); show(); });
    spin.addEventListener('click', () => {
      const on = root.classList.toggle('ik-cd-jewel-case--spin');
      spin.setAttribute('aria-pressed', String(on));
    });
    show();
  });
})();
