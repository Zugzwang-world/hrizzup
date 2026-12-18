(() => {
  'use strict';
  // Pause the trains when the tab is hidden, so they cost nothing in the background.
  const roots = document.querySelectorAll('.ik-freight-train-dividers');
  const sync = () => {
    const state = document.hidden ? 'paused' : 'running';
    roots.forEach((root) => {
      root.querySelectorAll('.ik-freight-train-dividers__strip, .ik-freight-train-dividers__smoke').forEach((el) => {
        el.style.animationPlayState = state;
      });
    });
  };
  if (roots.length) document.addEventListener('visibilitychange', sync);
})();
