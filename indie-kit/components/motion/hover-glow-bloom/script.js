(() => {
  'use strict';
  // Demo only: the "hold bloom" switch shows the hover state for touch and screenshots.
  const roots = document.querySelectorAll('.ik-hover-glow-bloom');
  const hold = document.querySelector('.ik-demo__hold');
  if (!hold || !roots.length) return;
  hold.addEventListener('click', () => {
    const on = hold.getAttribute('aria-pressed') !== 'true';
    hold.setAttribute('aria-pressed', String(on));
    roots.forEach((root) => {
      if (on) root.setAttribute('data-ik-on', '');
      else root.removeAttribute('data-ik-on');
    });
  });
})();
