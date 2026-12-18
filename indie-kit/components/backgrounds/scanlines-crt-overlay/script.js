(() => {
  'use strict';
  const KEY = 'ik:scanlines-crt-overlay';
  const OFF = 'ik-scanlines-crt-overlay--off';

  document.querySelectorAll('.ik-scanlines-crt-overlay').forEach((root) => {
    const button = root.querySelector('.ik-scanlines-crt-overlay__toggle');
    if (!button) return;

    const apply = (on) => {
      root.classList.toggle(OFF, !on);
      button.setAttribute('aria-pressed', String(on));
      button.textContent = on ? 'CRT effect: on' : 'CRT effect: off';
    };

    let on = root.dataset.ikEffect !== 'off';
    try {
      const saved = localStorage.getItem(KEY);
      if (saved === 'off') on = false;
      if (saved === 'on') on = true;
    } catch (err) { /* storage unavailable: keep default */ }
    apply(on);

    button.addEventListener('click', () => {
      on = !on;
      apply(on);
      try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (err) { /* ignore */ }
    });
  });
})();
