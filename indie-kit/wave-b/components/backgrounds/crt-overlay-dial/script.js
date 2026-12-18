(() => {
  'use strict';
  const NAME = 'ik-crt-overlay-dial';
  const KEY = 'ik:crt-overlay-dial';
  const read = () => {
    try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; }
  };
  const write = (v) => {
    try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* storage off */ }
  };

  document.querySelectorAll('.' + NAME).forEach((root) => {
    const power = root.querySelector('.' + NAME + '__power');
    const range = root.querySelector('.' + NAME + '__dial input');
    const out = root.querySelector('.' + NAME + '__value');
    const saved = read() || {};
    let on = saved.on !== false;
    let strength = Number.isFinite(saved.strength) ? saved.strength : Number(root.dataset.ikStrength || 55);

    const apply = () => {
      root.classList.toggle(NAME + '--off', !on);
      root.style.setProperty('--ik-strength', String(strength / 100));
      if (power) {
        power.setAttribute('aria-pressed', String(on));
        power.textContent = 'CRT: ' + (on ? 'on' : 'off');
      }
      if (range) { range.value = String(strength); range.disabled = !on; }
      if (out) out.textContent = strength + '%';
    };

    if (power) {
      power.addEventListener('click', () => {
        on = !on;
        apply();
        write({ on, strength });
      });
    }
    if (range) {
      range.addEventListener('input', () => {
        strength = Math.max(0, Math.min(100, Number(range.value) || 0));
        apply();
        write({ on, strength });
      });
    }
    apply();
  });
})();
