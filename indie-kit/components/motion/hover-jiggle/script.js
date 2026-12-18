(() => {
  'use strict';
  // Demo only: "Replay" plays the jiggle on every specimen in turn (so touch users see it too).
  const roots = document.querySelectorAll('.ik-hover-jiggle');
  const replay = document.querySelector('.ik-demo__replay');
  if (!replay || !roots.length) return;
  let timer = 0;
  replay.addEventListener('click', () => {
    clearTimeout(timer);
    roots.forEach((root) => root.removeAttribute('data-ik-on'));
    // Force a reflow so the animation restarts from the top.
    void document.body.offsetWidth;
    roots.forEach((root) => root.setAttribute('data-ik-on', ''));
    timer = setTimeout(() => {
      roots.forEach((root) => root.removeAttribute('data-ik-on'));
    }, 1600);
  });
})();
