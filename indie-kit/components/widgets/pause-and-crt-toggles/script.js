(() => {
  'use strict';
  const KEY = 'ik:pause-and-crt-toggles';
  const DEFAULTS = { calm: false, crt: true, plain: false };

  document.querySelectorAll('.ik-pause-and-crt-toggles').forEach((root) => {
    const state = Object.assign({}, DEFAULTS);
    let saved = false;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) { Object.assign(state, JSON.parse(raw)); saved = true; }
    } catch (err) { /* private mode: carry on */ }
    // Visitors who asked their system for less motion start calm.
    if (!saved && window.matchMedia('(prefers-reduced-motion: reduce)').matches) state.calm = true;

    const buttons = [...root.querySelectorAll('[data-setting]')];
    const apply = () => {
      root.classList.toggle('ik-pause-and-crt-toggles--calm', !!state.calm);
      root.classList.toggle('ik-pause-and-crt-toggles--crt', !!state.crt);
      root.classList.toggle('ik-pause-and-crt-toggles--plain', !!state.plain);
      buttons.forEach((b) => {
        const on = !!state[b.dataset.setting];
        b.setAttribute('aria-checked', String(on));
        b.querySelector('.ik-pause-and-crt-toggles__state').textContent = on ? 'on' : 'off';
      });
    };
    buttons.forEach((b) => b.addEventListener('click', () => {
      state[b.dataset.setting] = !state[b.dataset.setting];
      apply();
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (err) { /* ignore */ }
    }));
    apply();
  });
})();
