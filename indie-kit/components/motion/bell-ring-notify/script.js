(() => {
  'use strict';
  // Demo only: "Ring again" restarts the swing and the dot; "Keep ringing" loops the swing.
  const roots = document.querySelectorAll('.ik-bell-ring-notify');
  const replay = document.querySelector('.ik-demo__replay');
  const loop = document.querySelector('.ik-demo__loop');
  if (!roots.length) return;

  const restart = () => {
    roots.forEach((root) => root.setAttribute('data-ik-idle', ''));
    void document.body.offsetWidth; // reflow so both animations begin again
    roots.forEach((root) => root.removeAttribute('data-ik-idle'));
  };

  if (replay) replay.addEventListener('click', restart);

  if (loop) {
    loop.addEventListener('click', () => {
      const on = loop.getAttribute('aria-pressed') !== 'true';
      loop.setAttribute('aria-pressed', String(on));
      loop.textContent = on ? 'Hush the bell' : 'Keep ringing';
      roots.forEach((root) => {
        if (on) root.setAttribute('data-ik-loop', '');
        else root.removeAttribute('data-ik-loop');
      });
      restart();
    });
  }
})();
