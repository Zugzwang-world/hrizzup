(() => {
  'use strict';
  document.querySelectorAll('.ik-bright-rain-splash-warnings').forEach((root) => {
    const btn = root.querySelector('.ik-bright-rain-splash-warnings__still');
    if (!btn) return;
    const set = (still) => {
      root.classList.toggle('ik-bright-rain-splash-warnings--still', still);
      btn.setAttribute('aria-pressed', String(still));
      btn.textContent = still ? 'let it rain again' : 'hold the rain still';
    };
    let start = root.dataset.ikStill === 'true';
    try { if (localStorage.getItem('ik:bright-rain-splash-warnings') === '1') start = true; } catch (e) { /* storage off */ }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) start = true;
    set(start);
    btn.addEventListener('click', () => {
      const still = btn.getAttribute('aria-pressed') !== 'true';
      set(still);
      try { localStorage.setItem('ik:bright-rain-splash-warnings', still ? '1' : '0'); } catch (e) { /* storage off */ }
    });
  });
})();
