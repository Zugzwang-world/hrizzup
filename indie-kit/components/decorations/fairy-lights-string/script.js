(() => {
  'use strict';
  const KEY = 'ik:fairy-lights-string';
  const MODES = ['twinkle', 'steady', 'off'];

  document.querySelectorAll('.ik-fairy-lights-string').forEach((root) => {
    const button = root.querySelector('.ik-fairy-lights-string__switch');
    if (!button) return;
    let mode = MODES.includes(root.dataset.ikMode) ? root.dataset.ikMode : 'twinkle';
    try {
      const saved = localStorage.getItem(KEY);
      if (MODES.includes(saved)) mode = saved;
    } catch (err) { /* private mode: carry on */ }

    const show = () => {
      root.dataset.ikMode = mode;
      button.textContent = `Lights: ${mode}`;
    };
    button.addEventListener('click', () => {
      mode = MODES[(MODES.indexOf(mode) + 1) % MODES.length];
      show();
      try { localStorage.setItem(KEY, mode); } catch (err) { /* ignore */ }
    });
    show();
  });
})();
