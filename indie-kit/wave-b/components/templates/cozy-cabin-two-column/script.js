(() => {
  'use strict';
  const KEY = 'ik:cozy-cabin-two-column:lit';

  document.querySelectorAll('.ik-cozy-cabin-two-column').forEach((root) => {
    const lamp = root.querySelector('.ik-cozy-cabin-two-column__lamp');
    if (!lamp) return;

    let lit = root.getAttribute('data-ik-lit') === 'true';
    try {
      const saved = localStorage.getItem(KEY);
      if (saved === 'true' || saved === 'false') lit = saved === 'true';
    } catch (e) { /* storage blocked: keep the default */ }

    const show = () => {
      root.classList.toggle('ik-cozy-cabin-two-column--lit', lit);
      lamp.setAttribute('aria-pressed', String(lit));
      lamp.textContent = lit ? 'blow out the candle' : 'light the candle';
    };

    lamp.addEventListener('click', () => {
      lit = !lit;
      show();
      try { localStorage.setItem(KEY, String(lit)); } catch (e) { /* ignore */ }
    });

    show();
  });
})();
