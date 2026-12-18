(() => {
  'use strict';
  const KEY = 'ik:crt-settings-overlay';

  document.querySelectorAll('.ik-crt-settings-overlay').forEach((root) => {
    const q = (s) => root.querySelector('.ik-crt-settings-overlay__' + s);
    const on = q('on');
    const strength = q('strength');
    const vignette = q('vignette');
    const hum = q('hum');
    const value = q('value');
    if (!on || !strength || !vignette || !hum) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let state = { on: true, strength: parseInt(root.dataset.ikStrength, 10) || 45, vignette: true, hum: false };
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && typeof saved === 'object') state = Object.assign(state, saved);
    } catch (err) { /* use defaults */ }

    const apply = () => {
      root.classList.toggle('ik-crt-settings-overlay--off', !state.on);
      root.classList.toggle('ik-crt-settings-overlay--no-vignette', !state.vignette);
      root.classList.toggle('ik-crt-settings-overlay--hum', state.hum && !reduce);
      root.style.setProperty('--ik-lines', String(Math.min(60, state.strength) / 100));
      value.textContent = state.strength + '%';
      strength.disabled = !state.on;
      vignette.disabled = !state.on;
      hum.disabled = !state.on;
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (err) { /* ignore */ }
    };
    const sync = () => {
      on.checked = state.on;
      strength.value = String(state.strength);
      vignette.checked = state.vignette;
      hum.checked = state.hum;
    };

    on.addEventListener('change', () => { state.on = on.checked; apply(); });
    strength.addEventListener('input', () => { state.strength = parseInt(strength.value, 10) || 0; apply(); });
    vignette.addEventListener('change', () => { state.vignette = vignette.checked; apply(); });
    hum.addEventListener('change', () => { state.hum = hum.checked; apply(); });
    sync();
    apply();
  });
})();
