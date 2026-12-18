(() => {
  'use strict';

  document.querySelectorAll('.ik-extruded-3d-text').forEach((root) => {
    const angleInput = root.querySelector('[data-ik-angle-input]');
    const depthInput = root.querySelector('[data-ik-depth-input]');
    let angle = parseFloat(root.dataset.ikAngle);
    let depth = parseFloat(root.dataset.ikDepth);
    if (Number.isNaN(angle)) angle = 45;
    if (Number.isNaN(depth)) depth = 0.8;

    // The extrusion is a stack of text-shadows that all share one direction.
    const apply = () => {
      const rad = (angle * Math.PI) / 180;
      root.style.setProperty('--ik-dx', (Math.cos(rad) * depth).toFixed(3));
      root.style.setProperty('--ik-dy', (Math.sin(rad) * depth).toFixed(3));
    };

    if (angleInput) {
      angleInput.value = String(angle);
      angleInput.addEventListener('input', () => {
        angle = parseFloat(angleInput.value) || 0;
        apply();
      });
    }
    if (depthInput) {
      depthInput.value = String(depth);
      depthInput.addEventListener('input', () => {
        depth = parseFloat(depthInput.value) || 0.8;
        apply();
      });
    }
    apply();
  });
})();
