(() => {
  'use strict';
  const KEY = 'ik:text-size-panel';
  const MIN = 1;
  const MAX = 6;
  const DEFAULT_SIZE = 3;

  document.querySelectorAll('.ik-text-size-panel').forEach((root) => {
    const readout = root.querySelector('.ik-text-size-panel__readout');
    const state = {
      size: parseInt(root.dataset.ikSize, 10) || DEFAULT_SIZE,
      contrast: root.dataset.ikContrast || 'normal',
      spacing: root.dataset.ikSpacing || 'normal',
      face: root.dataset.ikFace || 'serif',
    };

    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && typeof saved === 'object') {
        if (saved.size >= MIN && saved.size <= MAX) state.size = saved.size;
        if (['normal', 'high', 'dark'].includes(saved.contrast)) state.contrast = saved.contrast;
        if (['normal', 'roomy'].includes(saved.spacing)) state.spacing = saved.spacing;
        if (['serif', 'sans'].includes(saved.face)) state.face = saved.face;
      }
    } catch (err) { /* ignore */ }

    const render = (announce) => {
      root.dataset.ikSize = String(state.size);
      root.dataset.ikContrast = state.contrast;
      root.dataset.ikSpacing = state.spacing;
      root.dataset.ikFace = state.face;
      root.querySelectorAll('[data-ik-contrast]').forEach((b) => {
        if (b !== root) b.setAttribute('aria-pressed', String(b.dataset.ikContrast === state.contrast));
      });
      const sp = root.querySelector('[data-ik-spacing="toggle"]');
      const fc = root.querySelector('[data-ik-face="toggle"]');
      if (sp) sp.setAttribute('aria-pressed', String(state.spacing === 'roomy'));
      if (fc) fc.setAttribute('aria-pressed', String(state.face === 'sans'));
      if (readout) {
        readout.textContent = announce
          ? 'Text size ' + state.size + ' of ' + MAX + ', ' + state.contrast + ' contrast, ' + state.spacing + ' lines, ' + state.face + ' type.'
          : 'Text size ' + state.size + ' of ' + MAX + '.';
      }
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (err) { /* ignore */ }
    };

    root.addEventListener('click', (event) => {
      const btn = event.target.closest('button');
      if (!btn || !root.contains(btn)) return;
      const act = btn.dataset.ikAct;
      if (act === 'bigger') state.size = Math.min(MAX, state.size + 1);
      else if (act === 'smaller') state.size = Math.max(MIN, state.size - 1);
      else if (act === 'reset') {
        state.size = DEFAULT_SIZE; state.contrast = 'normal'; state.spacing = 'normal'; state.face = 'serif';
      } else if (btn.dataset.ikContrast) state.contrast = btn.dataset.ikContrast;
      else if (btn.dataset.ikSpacing) state.spacing = state.spacing === 'roomy' ? 'normal' : 'roomy';
      else if (btn.dataset.ikFace) state.face = state.face === 'sans' ? 'serif' : 'sans';
      else return;
      render(true);
    });
    render(false);
  });
})();
