(() => {
  'use strict';

  document.querySelectorAll('.ik-five-scene-heading-flank').forEach((root) => {
    root.querySelectorAll('.ik-five-scene-heading-flank__scene').forEach((scene) => {
      const base = (scene.getAttribute('aria-label') || '').replace(/, press to (pause|play)$/, '');
      scene.addEventListener('click', () => {
        const paused = scene.getAttribute('aria-pressed') !== 'true';
        scene.setAttribute('aria-pressed', String(paused));
        scene.setAttribute('aria-label', base + (paused ? ', paused, press to play' : ', press to pause'));
      });
    });
  });
})();
