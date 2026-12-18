(() => {
  'use strict';

  // Optional touch: a small caption above the nav says what the link under your pointer is for.
  document.querySelectorAll('.ik-craft-room-footer-text-nav').forEach((root) => {
    const caption = root.querySelector('[data-ik-caption]');
    if (!caption) return;
    const links = root.querySelectorAll('[data-ik-desc]');
    const show = (a) => { caption.textContent = `${a.textContent}: ${a.dataset.ikDesc}`; };
    const clear = () => { caption.textContent = '\u00a0'; };
    links.forEach((a) => {
      a.addEventListener('mouseenter', () => show(a));
      a.addEventListener('focus', () => show(a));
      a.addEventListener('mouseleave', clear);
      a.addEventListener('blur', clear);
    });
  });
})();
