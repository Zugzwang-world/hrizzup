(() => {
  'use strict';
  // Demo only: Replay restarts every specimen; Repeat turns the one-shots into loops.
  const roots = document.querySelectorAll('.ik-attention-seekers-set');
  const replay = document.querySelector('.ik-demo__replay');
  const loop = document.querySelector('.ik-demo__loop');
  if (!roots.length) return;

  const restart = (root) => {
    root.style.animationName = 'none';
    void root.offsetWidth; // reflow so the animation starts again from 0
    root.style.animationName = '';
  };

  if (replay) replay.addEventListener('click', () => roots.forEach(restart));

  if (loop) {
    loop.addEventListener('click', () => {
      const on = loop.getAttribute('aria-pressed') !== 'true';
      loop.setAttribute('aria-pressed', String(on));
      loop.textContent = on ? 'Stop repeating' : 'Repeat';
      roots.forEach((root) => {
        if (on) root.setAttribute('data-ik-loop', '');
        else root.removeAttribute('data-ik-loop');
        restart(root);
      });
    });
  }

  // Click or press Enter/Space on a specimen to play just that one.
  roots.forEach((root) => {
    root.addEventListener('click', () => restart(root));
    root.addEventListener('keydown', (event) => {
      if (event.key === ' ' || event.key === 'Enter') {
        if (root.tagName !== 'A') event.preventDefault();
        restart(root);
      }
    });
  });
})();
