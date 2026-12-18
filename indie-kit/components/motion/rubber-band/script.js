(() => {
  'use strict';
  // Demo only: "Twang them all" plays the band on every specimen, letters rippling in turn.
  const roots = document.querySelectorAll('.ik-rubber-band');
  const replay = document.querySelector('.ik-demo__replay');
  if (!replay || !roots.length) return;
  let timer = 0;
  replay.addEventListener('click', () => {
    clearTimeout(timer);
    roots.forEach((root) => root.removeAttribute('data-ik-on'));
    void document.body.offsetWidth; // reflow so the animation restarts
    roots.forEach((root) => root.setAttribute('data-ik-on', ''));
    timer = setTimeout(() => {
      roots.forEach((root) => root.removeAttribute('data-ik-on'));
    }, 1600);
  });
})();
