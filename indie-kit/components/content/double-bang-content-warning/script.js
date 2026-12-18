(() => {
  'use strict';
  const KEY = 'ik:double-bang-content-warning';

  document.querySelectorAll('.ik-double-bang-content-warning').forEach((root) => {
    const calm = root.querySelector('[data-ik-calm-toggle]');
    const mute = root.querySelector('[data-ik-mute]');
    const blur = root.querySelector('[data-ik-blur]');
    const enter = root.querySelector('[data-ik-enter]');
    const status = root.querySelector('[data-ik-status]');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const state = { calm: reduced, mute: true, blur: true };
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && typeof saved === 'object') Object.assign(state, saved);
    } catch (err) { /* ignore */ }

    const sync = () => {
      root.dataset.ikCalm = String(state.calm);
      root.dataset.ikBlurred = String(state.blur);
      if (calm) calm.checked = state.calm;
      if (mute) mute.checked = state.mute;
      if (blur) blur.checked = state.blur;
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (err) { /* ignore */ }
    };

    if (calm) calm.addEventListener('change', () => { state.calm = calm.checked; sync(); });
    if (mute) mute.addEventListener('change', () => { state.mute = mute.checked; sync(); });
    if (blur) blur.addEventListener('change', () => { state.blur = blur.checked; sync(); });
    if (enter && status) {
      enter.addEventListener('click', () => {
        const bits = [state.calm ? 'calm mode on' : 'animation on', state.mute ? 'sound off' : 'sound allowed', state.blur ? 'art blurred' : 'art visible'];
        status.textContent = 'welcome in! (' + bits.join(', ') + ')';
      });
    }
    root.addEventListener('click', (e) => {
      if (e.target.closest('.ik-double-bang-content-warning__leave')) e.preventDefault();
    });
    sync();
  });
})();
