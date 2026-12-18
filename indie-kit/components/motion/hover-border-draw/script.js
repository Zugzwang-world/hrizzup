(() => {
  'use strict';
  // Demo only: the "Hold the pen down" switch draws every border so touch users can see it.
  const roots = document.querySelectorAll('.ik-hover-border-draw');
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
