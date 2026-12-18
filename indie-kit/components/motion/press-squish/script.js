(() => {
  'use strict';
  // Demo only: "Replay" presses every specimen for a moment, then lets go so the spring shows.
  const roots = document.querySelectorAll('.ik-press-squish');
  const replay = document.querySelector('.ik-demo__replay');
  if (!replay || !roots.length) return;
  let timer = 0;
  replay.addEventListener('click', () => {
    clearTimeout(timer);
    roots.forEach((root) => root.setAttribute('data-ik-on', ''));
    timer = setTimeout(() => {
      roots.forEach((root) => root.removeAttribute('data-ik-on'));
    }, 320);
  });
})();
